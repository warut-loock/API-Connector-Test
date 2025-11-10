import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Loader2, Mail, User, Key, Copy, Check } from "lucide-react";
import type { LoginRequest, LoginResponse } from "@shared/api-types";

interface Props {
  onResponse: (response: LoginResponse, request: LoginRequest) => void;
  onTokensReceived?: (authToken: string, refreshToken: string) => void;
  executeRequest?: <T = any>(
    endpoint: string,
    url: string,
    method: string,
    payload?: any,
    options?: { authToken?: string; skipAuth?: boolean }
  ) => Promise<T | null>;
}

export function LoginForm({ onResponse, onTokensReceived, executeRequest }: Props) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<LoginRequest>({
    U: "",
    P: "",
    E: "",
  });
  const [tokens, setTokens] = useState<{ auth: string; refresh: string } | null>(null);
  const [copiedAuth, setCopiedAuth] = useState(false);
  const [copiedRefresh, setCopiedRefresh] = useState(false);

  const fillTestData = () => {
    setFormData({
      U: "TestUser123",
      P: "TestPass123!",
      E: "test.user@example.com",
    });
  };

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
      if (executeRequest) {
        const data = await executeRequest<LoginResponse>(
          "/L",
          "https://appdev1.mkdev.eu/rapi.v1/L",
          "POST",
          formData,
          { skipAuth: true }
        );
        
        if (data?.A && data?.T) {
          setTokens({ auth: data.A, refresh: data.T });
          onTokensReceived?.(data.A, data.T);
        }
      } else {
        const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/L", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });

        const data: LoginResponse = await response.json();
        
        if (data.A && data.T) {
          setTokens({ auth: data.A, refresh: data.T });
          onTokensReceived?.(data.A, data.T);
        }
        
        onResponse(data, formData);
      }
    } catch (error) {
      if (!executeRequest) {
        onResponse(
          { M: "Netzwerkfehler: " + (error as Error).message },
          formData
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">Login</h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={fillTestData}
          data-testid="button-fill-login-test-data"
        >
          Test-Daten füllen
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="login-username" className="text-sm font-medium">
            Benutzername
          </Label>
          <div className="relative">
            <User className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            <Input
              id="login-username"
              value={formData.U}
              onChange={(e) => setFormData({ ...formData, U: e.target.value })}
              className="pl-10"
              placeholder="Benutzername"
              required
              data-testid="input-login-username"
            />
          </div>
        </div>

        <div className="space-y-1">
          <Label htmlFor="login-password" className="text-sm font-medium">
            Passwort
          </Label>
          <div className="relative">
            <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            <Input
              id="login-password"
              type="password"
              value={formData.P}
              onChange={(e) => setFormData({ ...formData, P: e.target.value })}
              className="pl-10"
              placeholder="Passwort"
              required
              data-testid="input-login-password"
            />
          </div>
        </div>

        <div className="space-y-1">
          <Label htmlFor="login-email" className="text-sm font-medium">
            E-Mail
          </Label>
          <div className="relative">
            <Mail className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            <Input
              id="login-email"
              type="email"
              value={formData.E}
              onChange={(e) => setFormData({ ...formData, E: e.target.value })}
              className="pl-10"
              placeholder="user@example.com"
              required
              data-testid="input-login-email"
            />
          </div>
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={loading}
          data-testid="button-login"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Login läuft...
            </>
          ) : (
            "Einloggen"
          )}
        </Button>
      </form>

      {tokens && (
        <div className="mt-6 space-y-4 pt-6 border-t">
          <div className="space-y-1">
            <Label htmlFor="auth-token" className="text-sm font-medium">
              Auth-Token
            </Label>
            <div className="flex gap-2">
              <Input
                id="auth-token"
                value={tokens.auth}
                readOnly
                className="font-mono text-sm"
                data-testid="text-auth-token"
              />
              <Button
                type="button"
                size="icon"
                variant="outline"
                onClick={() => copyToClipboard(tokens.auth, "auth")}
                data-testid="button-copy-auth-token"
              >
                {copiedAuth ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="refresh-token" className="text-sm font-medium">
              Refresh-Token
            </Label>
            <div className="flex gap-2">
              <Input
                id="refresh-token"
                value={tokens.refresh}
                readOnly
                className="font-mono text-sm"
                data-testid="text-refresh-token"
              />
              <Button
                type="button"
                size="icon"
                variant="outline"
                onClick={() => copyToClipboard(tokens.refresh, "refresh")}
                data-testid="button-copy-refresh-token"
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
