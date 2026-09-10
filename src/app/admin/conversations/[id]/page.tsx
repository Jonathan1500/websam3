import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/admin-auth";
export const dynamic = "force-dynamic";
import Link from "next/link";
import { ArrowLeft, Globe, MessageSquare } from "lucide-react";
import { createServiceClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { Message } from "@/types";

export default async function ConversationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Auth server-side: sin sesión válida no se renderiza nada de la BD
  const user = await getSessionUser();
  if (!user) redirect("/admin-login");

  const supabase = await createServiceClient();

  const { data: conversation } = await supabase
    .from("conversations")
    .select("*, lead:leads(name, email)")
    .eq("id", id)
    .single();

  if (!conversation) notFound();

  const { data: messages } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true });

  const lead = conversation.lead as { name?: string; email?: string } | null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/conversations"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a Conversaciones
        </Link>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3">
            {conversation.channel === "web" ? (
              <Globe className="h-6 w-6 text-muted-foreground" />
            ) : (
              <MessageSquare className="h-6 w-6 text-muted-foreground" />
            )}
            Conversación con {lead?.name ?? "Desconocido"}
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant={conversation.status === "active" ? "success" : "secondary"}>
              {conversation.status === "active" ? "Activa" : "Cerrada"}
            </Badge>
            <span className="text-sm text-muted-foreground capitalize">
              {conversation.channel} · {formatDate(conversation.created_at)}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Chat */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-0">
              <div className="max-h-[600px] overflow-y-auto p-6 space-y-4">
                {messages && messages.length > 0 ? (
                  messages.map((msg: Message) => (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex",
                        msg.role === "user" ? "justify-start" : "justify-end"
                      )}
                    >
                      {/* burbuja */}
                      <div
                        className={cn(
                          "max-w-[80%] rounded-2xl px-4 py-3",
                          msg.role === "user"
                            ? "bg-muted text-foreground"
                            : "bg-primary text-primary-foreground"
                        )}
                      >
                        <p className="text-xs font-medium mb-1 opacity-70">
                          {msg.role === "user" ? "Cliente" : msg.role === "assistant" ? "Asistente" : "Sistema"}
                        </p>
                        <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        <p className="text-[10px] mt-1 opacity-50">
                          {new Date(msg.created_at).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <MessageSquare className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                    <p className="text-sm text-muted-foreground">Sin mensajes aún</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Información</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Canal</p>
                <p className="text-sm font-medium capitalize">{conversation.channel}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Estado</p>
                <Badge variant={conversation.status === "active" ? "success" : "secondary"}>
                  {conversation.status === "active" ? "Activa" : "Cerrada"}
                </Badge>
              </div>
              {conversation.telegram_chat_id && (
                <div>
                  <p className="text-xs text-muted-foreground">Chat ID de Telegram</p>
                  <p className="text-sm font-medium font-mono">
                    {conversation.telegram_chat_id}
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground">Mensajes</p>
                <p className="text-sm font-medium">{messages?.length ?? 0}</p>
              </div>
            </CardContent>
          </Card>

          {lead && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Cliente</CardTitle>
              </CardHeader>
              <CardContent>
                {conversation.lead_id && (
                  <Link
                    href={`/admin/leads/${conversation.lead_id}`}
                    className="text-sm font-medium hover:underline"
                  >
                    {lead.name}
                  </Link>
                )}
                {!conversation.lead_id && (
                  <p className="text-sm font-medium">{lead.name}</p>
                )}
                <p className="text-xs text-muted-foreground mt-1">{lead.email}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
