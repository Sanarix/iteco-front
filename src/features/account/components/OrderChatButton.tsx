"use client";

import {
  CloseOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  FileWordOutlined,
  PaperClipOutlined,
} from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { App, Button, Input } from "antd";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { readApiError } from "@/features/auth/api/authApi";
import {
  downloadOrderFile,
  fetchOrderChat,
  orderChatKey,
  orderChatsKey,
  sendOrderMessage,
} from "@/features/shipments/api";
import type { OrderChatFile, OrderChatSummary } from "@/features/shipments/types";
import { formatOrderNumber } from "@/shared/utils/formatOrder";

const MAX_FILE_BYTES = 4 * 1024 * 1024;
const FILE_EXTENSIONS = new Set(["pdf", "doc", "docx", "txt"]);

const Shell = styled.div<{ $tall?: boolean }>`
  display: flex;
  flex-direction: column;
  flex: ${({ $tall }) => ($tall ? "1 1 auto" : "0 0 auto")};
  min-height: ${({ $tall }) => ($tall ? "0" : "auto")};
  height: ${({ $tall }) => ($tall ? "100%" : "auto")};
`;

const Thread = styled.div<{ $tall?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: ${({ $tall }) => ($tall ? "1 1 auto" : "0 1 auto")};
  max-height: ${({ $tall }) => ($tall ? "none" : "360px")};
  min-height: ${({ $tall }) => ($tall ? "0" : "180px")};
  overflow: auto;
  padding: 4px 2px 12px;
`;

const DateChip = styled.div`
  align-self: center;
  margin: 6px 0 2px;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(31, 41, 55, 0.78);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
  white-space: nowrap;
`;

const Bubble = styled.div<{ $mine?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: stretch;
  align-self: ${({ $mine }) => ($mine ? "flex-end" : "flex-start")};
  max-width: 80%;
  padding: 8px 12px;
  border-radius: 12px;
  background: ${({ $mine, theme }) => ($mine ? theme.colors.accentBlue : theme.colors.pageBg)};
  color: ${({ $mine, theme }) => ($mine ? "#fff" : theme.colors.text)};
`;

const Text = styled.div`
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

const Time = styled.time<{ $mine?: boolean }>`
  align-self: flex-end;
  margin-top: 4px;
  font-size: 11px;
  line-height: 1;
  color: ${({ $mine }) => ($mine ? "rgba(255, 255, 255, 0.8)" : "#9ca3af")};
`;

const FileCard = styled.button<{ $mine?: boolean; $lead?: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 180px;
  margin-top: ${({ $lead }) => ($lead ? "8px" : "0")};
  padding: 8px 10px;
  border: 0;
  border-radius: 8px;
  background: ${({ $mine }) => ($mine ? "rgba(255, 255, 255, 0.16)" : "#fff")};
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;

  &:disabled {
    cursor: wait;
    opacity: 0.7;
  }
`;

const FileIcon = styled.span`
  flex: 0 0 auto;
  font-size: 18px;
  line-height: 1;
`;

const FileInfo = styled.span`
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 2px;
`;

const FileName = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  font-weight: 600;
`;

const FileSize = styled.span<{ $mine?: boolean }>`
  font-size: 11px;
  color: ${({ $mine }) => ($mine ? "rgba(255, 255, 255, 0.75)" : "#9ca3af")};
`;

const ComposerColumn = styled.div`
  flex-shrink: 0;
  margin-top: auto;
  padding-top: 12px;
`;

const PendingFile = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  padding: 6px 8px 6px 10px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.pageBg};
  color: ${({ theme }) => theme.colors.text};
  font-size: 13px;
`;

const PendingName = styled.span`
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const HiddenFile = styled.input`
  display: none;
`;

const Empty = styled.div`
  margin: auto;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: center;
`;

const Composer = styled.form`
  display: flex;
  gap: 8px;
  align-items: flex-end;
`;

const Route = styled.div`
  margin-bottom: 12px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

function formatMessageDay(value: string): string {
  const date = new Date(value);
  const now = new Date();
  const day = date.toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
  const yearAgo = new Date(now);
  yearAgo.setFullYear(now.getFullYear() - 1);
  if (date.getTime() <= yearAgo.getTime()) {
    return `${day} ${date.getFullYear()}`;
  }
  return day;
}

function formatMessageTime(value: string): string {
  return new Date(value).toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isSameDay(left: string, right: string): boolean {
  const a = new Date(left);
  const b = new Date(right);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} Б`;
  }
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} КБ`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
}

function fileExtension(name: string): string {
  return name.toLowerCase().split(".").pop() ?? "";
}

function attachmentError(file: File): string | null {
  if (!FILE_EXTENSIONS.has(fileExtension(file.name))) {
    return "Можно прикрепить PDF, Word (doc, docx) или TXT";
  }
  if (file.size === 0) {
    return "Файл пустой";
  }
  if (file.size > MAX_FILE_BYTES) {
    return "Файл больше 4 МБ";
  }
  return null;
}

function FileGlyph({ file }: { file: OrderChatFile }) {
  const extension = fileExtension(file.fileName);
  if (extension === "pdf") {
    return <FilePdfOutlined />;
  }
  if (extension === "doc" || extension === "docx") {
    return <FileWordOutlined />;
  }
  return <FileTextOutlined />;
}

async function readDownloadError(error: unknown): Promise<string> {
  if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
    try {
      const text = await error.response.data.text();
      const parsed = JSON.parse(text) as { message?: unknown };
      if (typeof parsed.message === "string" && parsed.message) {
        return parsed.message;
      }
    } catch {
      return "Не удалось скачать файл";
    }
  }
  return readApiError(error, "Не удалось скачать файл");
}

type ThreadProps = {
  orderId: string;
  tall?: boolean;
  showHeading?: boolean;
};

export function OrderChatThread({ orderId, tall = false, showHeading = true }: ThreadProps) {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const chat = useQuery({
    queryKey: orderChatKey(orderId),
    queryFn: () => fetchOrderChat(orderId),
  });
  const send = useMutation({
    mutationFn: (input: { body: string; file: File | null }) =>
      sendOrderMessage(orderId, input.body, input.file),
    onSuccess: async () => {
      setText("");
      setFile(null);
      await queryClient.invalidateQueries({ queryKey: orderChatKey(orderId) });
      await queryClient.invalidateQueries({ queryKey: orderChatsKey });
    },
    onError: (error) => {
      message.error(readApiError(error, "Не удалось отправить сообщение"));
    },
  });

  const messages = chat.data?.messages ?? [];
  const lastMessageId = messages.at(-1)?.id;
  const readToken = useRef<string | null>(null);

  useEffect(() => {
    if (!chat.isSuccess) {
      return;
    }
    const token = `${orderId}:${lastMessageId ?? "empty"}`;
    if (readToken.current === token) {
      return;
    }
    readToken.current = token;
    void queryClient.invalidateQueries({ queryKey: orderChatsKey });
  }, [chat.isSuccess, lastMessageId, orderId, queryClient]);

  useEffect(() => {
    const thread = threadRef.current;
    if (!thread) {
      return;
    }
    thread.scrollTop = thread.scrollHeight;
  }, [lastMessageId, messages.length, orderId]);

  const submit = () => {
    const body = text.trim();
    if ((!body && !file) || send.isPending) {
      return;
    }
    send.mutate({ body, file });
  };

  const pickFile = (next: File | undefined) => {
    if (!next) {
      return;
    }
    const problem = attachmentError(next);
    if (problem) {
      message.error(problem);
      return;
    }
    setFile(next);
  };

  const download = async (messageId: string, attachment: OrderChatFile) => {
    if (downloadingId) {
      return;
    }
    setDownloadingId(messageId);
    try {
      await downloadOrderFile(orderId, messageId, attachment.fileName);
    } catch (error) {
      message.error(await readDownloadError(error));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <Shell $tall={tall}>
      {showHeading && chat.data ? (
        <Route>
          {chat.data.peerName} · {formatOrderNumber(chat.data.orderNumber)}
          <br />
          {chat.data.fromLabel} — {chat.data.toLabel}
        </Route>
      ) : null}
      <Thread ref={threadRef} $tall={tall}>
        {chat.isLoading ? <Empty>Загружаем переписку…</Empty> : null}
        {chat.isError ? <Empty>Не удалось открыть чат по этому заказу.</Empty> : null}
        {chat.isSuccess && messages.length === 0 ? (
          <Empty>Сообщений пока нет. Напишите первое.</Empty>
        ) : null}
        {messages.map((item, index) => {
          const previous = messages[index - 1];
          const showDay = !previous || !isSameDay(previous.createdAt, item.createdAt);
          return (
            <Fragment key={item.id}>
              {showDay ? <DateChip>{formatMessageDay(item.createdAt)}</DateChip> : null}
              <Bubble $mine={item.mine}>
                {item.body ? <Text>{item.body}</Text> : null}
                {item.file ? (
                  <FileCard
                    type="button"
                    $mine={item.mine}
                    $lead={Boolean(item.body)}
                    disabled={downloadingId === item.id}
                    aria-label={`Скачать ${item.file.fileName}`}
                    onClick={() => {
                      if (item.file) {
                        void download(item.id, item.file);
                      }
                    }}
                  >
                    <FileIcon>
                      <FileGlyph file={item.file} />
                    </FileIcon>
                    <FileInfo>
                      <FileName>{item.file.fileName}</FileName>
                      <FileSize $mine={item.mine}>{formatFileSize(item.file.sizeBytes)}</FileSize>
                    </FileInfo>
                  </FileCard>
                ) : null}
                <Time $mine={item.mine} dateTime={item.createdAt}>
                  {formatMessageTime(item.createdAt)}
                </Time>
              </Bubble>
            </Fragment>
          );
        })}
      </Thread>
      <ComposerColumn>
        {file ? (
          <PendingFile>
            <PaperClipOutlined />
            <PendingName>{file.name}</PendingName>
            <Button
              type="text"
              size="small"
              icon={<CloseOutlined />}
              aria-label="Убрать файл"
              disabled={send.isPending}
              onClick={() => setFile(null)}
            />
          </PendingFile>
        ) : null}
        <Composer
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <HiddenFile
            ref={fileRef}
            type="file"
            accept=".pdf,.doc,.docx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
            onChange={(event) => {
              pickFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <Button
            htmlType="button"
            icon={<PaperClipOutlined />}
            aria-label="Прикрепить документ"
            title="PDF, Word или TXT, до 4 МБ"
            disabled={send.isPending}
            onClick={() => fileRef.current?.click()}
          />
          <Input.TextArea
            value={text}
            autoSize={{ minRows: 1, maxRows: 4 }}
            maxLength={1000}
            placeholder="Сообщение"
            onChange={(event) => setText(event.target.value)}
            onPressEnter={(event) => {
              if (!event.shiftKey) {
                event.preventDefault();
                submit();
              }
            }}
          />
          <Button
            type="primary"
            htmlType="submit"
            loading={send.isPending}
            disabled={!text.trim() && !file}
          >
            Отправить
          </Button>
        </Composer>
      </ComposerColumn>
    </Shell>
  );
}

type ButtonProps = {
  orderId: string;
  label?: string;
};

export function OrderChatButton({ orderId, label = "Связь с грузоотправителем" }: ButtonProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const openChat = () => {
    queryClient.setQueryData<OrderChatSummary[]>(orderChatsKey, (current) =>
      current?.map((item) => (item.orderId === orderId ? { ...item, unread: 0 } : item)),
    );
    router.push(`/account?tab=chats&chat=${orderId}`);
  };

  return (
    <Button size="small" onClick={openChat}>
      {label}
    </Button>
  );
}
