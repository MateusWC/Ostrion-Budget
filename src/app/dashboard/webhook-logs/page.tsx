"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function WebhookLogsPage() {
  const [logs, setLogs] = useState<{ id: string; topic: string; body: unknown; created_at: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("webhook_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      setLogs(data || []);
      setLoading(false);
    }
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="text-center py-16"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" /></div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Webhook Logs</h1>
      <p className="text-gray-500 mb-6">{logs.length} eventos recebidos</p>

      {logs.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <p className="text-gray-400">Nenhum evento recebido ainda.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {logs.map((log) => (
            <div key={log.id} className="bg-white rounded-xl shadow-md p-4">
              <div className="flex items-center gap-3 mb-2">
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                  log.topic === "payment" ? "bg-green-100 text-green-700" :
                  log.topic?.includes("preapproval") ? "bg-blue-100 text-blue-700" :
                  "bg-gray-100 text-gray-700"
                }`}>
                  {log.topic || "desconhecido"}
                </span>
                <span className="text-xs text-gray-400">
                  {new Date(log.created_at).toLocaleString("pt-BR")}
                </span>
              </div>
              <pre className="text-xs text-gray-600 bg-gray-50 rounded-lg p-3 overflow-x-auto max-h-48 overflow-y-auto">
                {JSON.stringify(log.body, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
