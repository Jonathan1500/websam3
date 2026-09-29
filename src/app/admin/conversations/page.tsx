"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MessageSquare, Globe, Send as TelegramIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatDate, truncate } from "@/lib/utils";
import type { Conversation, Message } from "@/types";

interface ConversationWithDetails extends Conversation {
  lead?: { name?: string } | null;
  lastMessage?: Message | null;
}

export default function ConversationsPage() {
  const router = useRouter();
  const supabase = createClient();
  const [conversations, setConversations] = useState<ConversationWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState<string>("");

  async function fetchConversations() {
    setLoading(true);
    let query = supabase
      .from("conversations")
      .select("*, lead:leads(name)")
      .order("updated_at", { ascending: false });

    if (channelFilter) {
      query = query.eq("channel", channelFilter);
    }

    const { data } = await query;

    // Fetch last message for each conversation
    if (data && data.length > 0) {
      const enriched = await Promise.all(
        data.map(async (conv: ConversationWithDetails) => {
          const { data: messages } = await supabase
            .from("messages")
            .select("*")
            .eq("conversation_id", conv.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .single();

          return { ...conv, lastMessage: messages };
        })
      );
      setConversations(enriched);
    } else {
      setConversations(data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    void (async () => {
      await fetchConversations();
    })();
  }, [channelFilter]);

  const filtered = conversations.filter((c) => {
    if (!search) return true;
    const leadName =
      (c.lead as { name?: string } | null)?.name ?? "";
    return leadName.toLowerCase().includes(search.toLowerCase());
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Conversaciones</h1>
          <p className="text-muted-foreground">Cargando conversaciones...</p>
        </div>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-border bg-card p-4 animate-pulse"
            >
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 bg-muted rounded" />
                  <div className="h-3 w-48 bg-muted rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Conversaciones</h1>
        <p className="text-muted-foreground">
          Ve todas las conversaciones de chat por canal.
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre de cliente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={channelFilter === "" ? "default" : "outline"}
            size="sm"
            onClick={() => setChannelFilter("")}
          >
            Todas
          </Button>
          <Button
            variant={channelFilter === "web" ? "default" : "outline"}
            size="sm"
            onClick={() => setChannelFilter("web")}
            className="gap-1.5"
          >
            <Globe className="h-3.5 w-3.5" />
            Web
          </Button>
          <Button
            variant={channelFilter === "telegram" ? "default" : "outline"}
            size="sm"
            onClick={() => setChannelFilter("telegram")}
            className="gap-1.5"
          >
            <TelegramIcon className="h-3.5 w-3.5" />
            Telegram
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-12 text-center">
            <MessageSquare className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
            <p className="text-sm text-muted-foreground">No se encontraron conversaciones</p>
          </div>
        ) : (
          filtered.map((conv) => (
            <button
              key={conv.id}
              onClick={() => router.push(`/admin/conversations/${conv.id}`)}
              className="w-full flex items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left transition-all hover:shadow-sm hover:bg-muted/50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 shrink-0">
                {conv.channel === "web" ? (
                  <Globe className="h-5 w-5 text-primary" />
                ) : (
                  <TelegramIcon className="h-5 w-5 text-primary" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium truncate">
                    {(conv.lead as { name?: string } | null)?.name ?? "Desconocido"}
                  </p>
                  <Badge
                    variant={conv.status === "active" ? "success" : "secondary"}
                    className="shrink-0"
                  >
                    {conv.status === "active" ? "Activa" : "Cerrada"}
                  </Badge>
                </div>
                {conv.lastMessage && (
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {truncate(conv.lastMessage.content, 80)}
                  </p>
                )}
              </div>
              <span className="text-xs text-muted-foreground shrink-0 hidden sm:block">
                {formatDate(conv.updated_at)}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
