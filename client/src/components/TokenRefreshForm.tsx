import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Loader2, Key, Copy, Check } from "lucide-react";
import type { RefreshTokenRequest, RefreshTokenResponse } from "@shared/api-types";

interface Props {
  onResponse: (response: RefreshTokenResponse, request: RefreshTokenRequest) => void;
  initialRefreshToken?: string;
  onTokensReceived?: (authToken: string, refreshToken: string) => void;
}

export function TokenRefreshForm({ onResponse, initialRefreshToken, onTokensReceived }: Props) {
  const [loading, setLoading] = useState(false);
  const [refreshToken, setRefreshToken] = useState(initialRefreshToken || "");
  const [newTokens, setNewTokens] = useState<{ auth: string; refresh: string } | null>(null);
  const [copiedAuth, setCopiedAuth] = useState(false);
  const [copiedRefresh, setCopiedRefresh] = useState(false);

  useEffect(() => {
    if (initialRefreshToken) {
      setRefreshToken(initialRefreshToken);
    }
  }, [initialRefreshToken]);

  const copyToClipboard = async (text: string, type: "auth" | "refresh") => {
    await navigator.clipboard.writeText(text);
    if (type === "auth") {
      setCopiedAuth(true);
      setTimeout(() => setCopiedAuth(false), 2000);
    } else {
      setCopiedRefresh(true);
      setTimeout(() => setCopiedRefresh(false), 2000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/RT", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ T: refreshToken }),
      });

      const data: RefreshTokenResponse = await response.json();
      
      if (data.A && data.T) {
        setNewTokens({ auth: data.A, refresh: data.T });
        setRefreshToken(data.T);
        onTokensReceived?.(data.A, data.T);
      }
      
      onResponse(data, { T: refreshToken });
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        { T: refreshToken }
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold mb-6">Token Aktualisieren</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="refresh-token-input" className="text-sm font-medium">
            Refresh-Token
          </Label>
          <div className="relative">
            <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            <Input
              id="refresh-token-input"
              value={refreshToken}
              onChange={(e) => setRefreshToken(e.target.value)}
              className="pl-10 font-mono text-sm"
              placeholder="Ihr Refresh-Token"
              required
              data-testid="input-refresh-token"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Der Refresh-Token aus dem Login
          </p>
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={loading}
          data-testid="button-refresh-token"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Aktualisierung läuft...
            </>
          ) : (
            "Token aktualisieren"
          )}
        </Button>
      </form>

      {newTokens && (
        <div className="mt-6 space-y-4 pt-6 border-t">
          <div className="space-y-1">
            <Label htmlFor="new-auth-token" className="text-sm font-medium">
              Neuer Auth-Token
            </Label>
            <div className="flex gap-2">
              <Input
                id="new-auth-token"
                value={newTokens.auth}
                readOnly
                className="font-mono text-sm"
                data-testid="text-new-auth-token"
              />
              <Button
                type="button"
                size="icon"
                variant="outline"
                onClick={() => copyToClipboard(newTokens.auth, "auth")}
                data-testid="button-copy-new-auth-token"
              >
                {copiedAuth ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="new-refresh-token" className="text-sm font-medium">
              Neuer Refresh-Token
            </Label>
            <div className="flex gap-2">
              <Input
                id="new-refresh-token"
                value={newTokens.refresh}
                readOnly
                className="font-mono text-sm"
                data-testid="text-new-refresh-token"
              />
              <Button
                type="button"
                size="icon"
                variant="outline"
                onClick={() => copyToClipboard(newTokens.refresh, "refresh")}
                data-testid="button-copy-new-refresh-token"
              >
                {copiedRefresh ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
