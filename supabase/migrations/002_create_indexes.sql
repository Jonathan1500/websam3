-- Indexes for leads
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_service ON leads(service);
CREATE INDEX idx_leads_created_at ON leads(created_at);

-- Indexes for quotes
CREATE INDEX idx_quotes_lead_id ON quotes(lead_id);
CREATE INDEX idx_quotes_status ON quotes(status);

-- Indexes for conversations
CREATE INDEX idx_conversations_lead_id ON conversations(lead_id);
CREATE INDEX idx_conversations_telegram_chat_id ON conversations(telegram_chat_id);

-- Indexes for messages
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);

-- Indexes for bot_sessions
CREATE INDEX idx_bot_sessions_telegram_chat_id ON bot_sessions(telegram_chat_id);

-- Indexes for pricing_rules
CREATE INDEX idx_pricing_rules_technology_complexity ON pricing_rules(technology, complexity);

-- Indexes for attachments
CREATE INDEX idx_attachments_lead_id ON attachments(lead_id);

-- Additional useful indexes
CREATE INDEX idx_clients_user_id ON clients(user_id);
CREATE INDEX idx_projects_lead_id ON projects(lead_id);
CREATE INDEX idx_requirements_lead_id ON requirements(lead_id);
CREATE INDEX idx_ai_analysis_lead_id ON ai_analysis(lead_id);
CREATE INDEX idx_notifications_read ON notifications(read);
