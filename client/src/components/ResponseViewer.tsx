import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, AlertCircle, Download, Trash2 } from "lucide-react";
import { ERROR_CODES } from "@shared/api-types";

interface Response {
  request: any;
  response: any;
  endpoint: string;
  timestamp: string;
  url?: string;
  method?: string;
  headers?: Record<string, string>;
}

interface Props {
  responses: Response[];
  onClear?: () => void;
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
                <h4 className="text-sm font-medium text-muted-foreground mb-3">Debug-Informationen</h4>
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
          </Card>
        );
      })}
    </div>
  );
}
