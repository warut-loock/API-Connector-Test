import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CheckCircle, XCircle, AlertCircle, Download, Trash2, ChevronDown, Copy, Check, Clock, Server } from "lucide-react";
import { ERROR_CODES } from "@shared/api-types";
import { useState } from "react";

interface Response {
  request: any;
  response: any;
  endpoint: string;
  timestamp: string;
  url?: string;
  method?: string;
  headers?: Record<string, string>;
  status?: number;
  statusText?: string;
  ok?: boolean;
  responseHeaders?: Record<string, string>;
  duration?: number;
  rawBody?: string;
  errorType?: 'network' | 'cors' | 'timeout' | 'parse' | 'server';
}

interface Props {
  responses: Response[];
  onClear?: () => void;
}

function DebugInfoItem({ item }: { item: Response }) {
  const [copiedRaw, setCopiedRaw] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const copyRawBody = async () => {
    if (item.rawBody) {
      await navigator.clipboard.writeText(item.rawBody);
      setCopiedRaw(true);
      setTimeout(() => setCopiedRaw(false), 2000);
    }
  };

  const getErrorTypeInfo = (type?: string) => {
    switch (type) {
      case 'cors':
        return { label: 'CORS-Fehler', variant: 'destructive' as const, desc: 'Cross-Origin Request blockiert' };
      case 'network':
        return { label: 'Netzwerk-Fehler', variant: 'destructive' as const, desc: 'Server nicht erreichbar' };
      case 'timeout':
        return { label: 'Timeout', variant: 'destructive' as const, desc: 'Server antwortet nicht' };
      case 'parse':
        return { label: 'Parse-Fehler', variant: 'secondary' as const, desc: 'Ungültige JSON-Antwort' };
      case 'server':
        return { label: 'Server-Fehler', variant: 'destructive' as const, desc: 'HTTP-Fehler vom Server' };
      default:
        return null;
    }
  };

  const errorInfo = getErrorTypeInfo(item.errorType);
  const hasDebugInfo = item.status || item.duration || item.responseHeaders || item.rawBody || item.errorType;

  if (!hasDebugInfo) return null;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="mt-4 pt-4 border-t">
      <CollapsibleTrigger className="flex items-center justify-between w-full group">
        <h4 className="text-sm font-medium text-muted-foreground">Erweiterte Debug-Informationen</h4>
        <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </CollapsibleTrigger>
      
      <CollapsibleContent className="mt-3 space-y-3">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {item.status && (
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground">HTTP Status</span>
              <div className="flex items-center gap-2">
                <Badge variant={item.ok ? "default" : "destructive"} className="font-mono">
                  {item.status}
                </Badge>
                {item.statusText && (
                  <span className="text-xs text-muted-foreground">{item.statusText}</span>
                )}
              </div>
            </div>
          )}
          
          {item.duration !== undefined && (
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground">Response-Zeit</span>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-mono">{item.duration}ms</span>
              </div>
            </div>
          )}

          {errorInfo && (
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground">Fehlertyp</span>
              <div className="space-y-1">
                <Badge variant={errorInfo.variant}>{errorInfo.label}</Badge>
                <p className="text-xs text-muted-foreground">{errorInfo.desc}</p>
              </div>
            </div>
          )}
        </div>

        {item.responseHeaders && Object.keys(item.responseHeaders).length > 0 && (
          <div className="space-y-2">
            <span className="text-sm font-medium text-muted-foreground">Response-Headers</span>
            <div className="bg-muted/30 rounded p-3 space-y-1">
              {Object.entries(item.responseHeaders).map(([key, value]) => (
                <div key={key} className="flex gap-2 text-xs font-mono">
                  <span className="text-muted-foreground min-w-40">{key}:</span>
                  <span className="break-all">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {item.rawBody && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">Raw Response Body</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={copyRawBody}
                className="h-7 gap-2"
                data-testid="button-copy-raw-body"
              >
                {copiedRaw ? (
                  <>
                    <Check className="h-3 w-3" />
                    Kopiert
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Kopieren
                  </>
                )}
              </Button>
            </div>
            <div className="bg-muted/30 rounded p-3 max-h-60 overflow-auto">
              <pre className="text-xs font-mono whitespace-pre-wrap break-all">{item.rawBody}</pre>
            </div>
          </div>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}

export function ResponseViewer({ responses, onClear }: Props) {
  const exportResponses = () => {
    const exportData = {
      exportDate: new Date().toISOString(),
      totalResponses: responses.length,
      responses: responses.map(r => ({
        ...r,
        statusCode: r.response.RC ?? r.response.C,
        success: r.response.RC === 0 || r.response.C === 0,
      })),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `api-test-results-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  const getErrorMessage = (endpoint: string, errorCode: number): string | null => {
    const endpointMap: Record<string, any> = {
      "/R": ERROR_CODES.REGISTRATION,
      "/CM-GET": ERROR_CODES.EMAIL_CONFIRM_STEP1,
      "/CM-POST": ERROR_CODES.EMAIL_CONFIRM_STEP2,
      "/L": ERROR_CODES.LOGIN,
      "/RT": ERROR_CODES.REFRESH_TOKEN,
      "/PC": ERROR_CODES.POST_CONTENT,
    };

    const errors = endpointMap[endpoint];
    return errors?.[errorCode] || null;
  };

  const isSuccess = (response: any): boolean => {
    return response.RC === 0 || response.C === 0;
  };

  const getStatusColor = (response: any): "success" | "error" | "info" => {
    if (isSuccess(response)) return "success";
    if (response.RC === -1) return "error";
    return "error";
  };

  if (responses.length === 0) {
    return (
      <Card className="p-8 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Keine Antworten</h3>
        <p className="text-sm text-muted-foreground">
          API-Antworten werden hier angezeigt, nachdem Sie eine Anfrage gesendet haben.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 justify-end">
        <Button 
          onClick={exportResponses} 
          variant="outline"
          className="gap-2"
          data-testid="button-export-responses"
        >
          <Download className="h-4 w-4" />
          Exportieren ({responses.length})
        </Button>
        {onClear && (
          <Button 
            onClick={onClear} 
            variant="destructive"
            className="gap-2"
            data-testid="button-clear-responses"
          >
            <Trash2 className="h-4 w-4" />
            Alle löschen
          </Button>
        )}
      </div>

      {responses.slice().reverse().map((item, index) => {
        const status = getStatusColor(item.response);
        const errorCode = item.response.RC || item.response.C;
        const errorMessage = errorCode && errorCode !== 0 ? getErrorMessage(item.endpoint, errorCode) : null;

        return (
          <Card key={index} className="p-6" data-testid={`response-${responses.length - 1 - index}`}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                {status === "success" ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600" />
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">
                      {item.endpoint}
                    </h3>
                    <Badge variant={status === "success" ? "default" : "destructive"}>
                      {status === "success" ? "Erfolg" : "Fehler"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{item.timestamp}</p>
                </div>
              </div>
              {errorCode !== undefined && (
                <Badge variant="outline" className="font-mono">
                  RC: {errorCode}
                </Badge>
              )}
            </div>

            {errorMessage && (
              <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                <p className="text-sm text-destructive-foreground">{errorMessage}</p>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground">Anfrage</h4>
                <div className="bg-muted/50 rounded-md p-3 overflow-x-auto">
                  <pre className="text-xs font-mono whitespace-pre-wrap" data-testid="request-data">
                    {JSON.stringify(item.request, null, 2)}
                  </pre>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground">Antwort</h4>
                <div className={`rounded-md p-3 overflow-x-auto ${
                  status === "success" 
                    ? "bg-green-50 dark:bg-green-950/20" 
                    : "bg-red-50 dark:bg-red-950/20"
                }`}>
                  <pre className="text-xs font-mono whitespace-pre-wrap" data-testid="response-data">
                    {JSON.stringify(item.response, null, 2)}
                  </pre>
                </div>
              </div>
            </div>

            {item.response.M && (
              <div className="mt-4 pt-4 border-t">
                <h4 className="text-sm font-medium text-muted-foreground mb-2">Nachricht</h4>
                <p className="text-sm">{item.response.M}</p>
              </div>
            )}

            {(item.url || item.method || item.headers) && (
              <div className="mt-4 pt-4 border-t">
                <h4 className="text-sm font-medium text-muted-foreground mb-3">Request-Details</h4>
                <div className="space-y-2 text-xs">
                  {item.method && (
                    <div className="flex gap-2">
                      <span className="text-muted-foreground font-medium min-w-20">HTTP-Methode:</span>
                      <Badge variant="outline" className="font-mono text-xs">{item.method}</Badge>
                    </div>
                  )}
                  {item.url && (
                    <div className="flex gap-2">
                      <span className="text-muted-foreground font-medium min-w-20">URL:</span>
                      <span className="font-mono text-xs break-all">{item.url}</span>
                    </div>
                  )}
                  {item.headers && Object.keys(item.headers).length > 0 && (
                    <div>
                      <span className="text-muted-foreground font-medium">Request-Headers:</span>
                      <div className="mt-2 bg-muted/30 rounded p-2 font-mono text-xs">
                        {Object.entries(item.headers).map(([key, value]) => (
                          <div key={key} className="flex gap-2">
                            <span className="text-muted-foreground">{key}:</span>
                            <span className="break-all">{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <DebugInfoItem item={item} />
          </Card>
        );
      })}
    </div>
  );
}
