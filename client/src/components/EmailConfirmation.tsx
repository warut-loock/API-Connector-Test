import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Loader2, Key, User } from "lucide-react";
import type { EmailConfirmStep1Response, EmailConfirmStep2Request, EmailConfirmStep2Response } from "@shared/api-types";

interface Props {
  onResponse: (response: any, request: any, step: 1 | 2) => void;
}

export function EmailConfirmation({ onResponse }: Props) {
  const [loading, setLoading] = useState(false);
  const [step1Key, setStep1Key] = useState("");
  const [step2Data, setStep2Data] = useState({ U: "", K: "" });
  const [confirmationKey, setConfirmationKey] = useState("");

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`https://appdev1.mkdev.eu/rapi.v1/CM?A=${encodeURIComponent(step1Key)}`, {
        method: "GET",
      });

      const data: EmailConfirmStep1Response = await response.json();
      if (data.K) {
        setConfirmationKey(data.K);
        setStep2Data({ ...step2Data, K: data.K });
      }
      onResponse(data, { A: step1Key }, 1);
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        { A: step1Key },
        1
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/CM", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(step2Data),
      });

      const data: EmailConfirmStep2Response = await response.json();
      onResponse(data, step2Data, 2);
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        step2Data,
        2
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-6">E-Mail Bestätigung - Schritt 1</h2>
        <form onSubmit={handleStep1Submit} className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="confirm-key-step1" className="text-sm font-medium">
              Registrierungsschlüssel
            </Label>
            <div className="relative">
              <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
              <Input
                id="confirm-key-step1"
                value={step1Key}
                onChange={(e) => setStep1Key(e.target.value)}
                className="pl-10 font-mono text-sm"
                placeholder="dXNlckBLEG..."
                required
                data-testid="input-registration-key"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Der Schlüssel aus dem Bestätigungslink in der E-Mail
            </p>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={loading}
            data-testid="button-confirm-step1"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Überprüfung läuft...
              </>
            ) : (
              "Bestätigungsschlüssel abrufen"
            )}
          </Button>
        </form>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-6">E-Mail Bestätigung - Schritt 2</h2>
        <form onSubmit={handleStep2Submit} className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="confirm-username" className="text-sm font-medium">
              Benutzername
            </Label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
              <Input
                id="confirm-username"
                value={step2Data.U}
                onChange={(e) => setStep2Data({ ...step2Data, U: e.target.value })}
                className="pl-10"
                placeholder="Ihr Benutzername"
                required
                data-testid="input-confirm-username"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="confirm-key-step2" className="text-sm font-medium">
              Bestätigungsschlüssel
            </Label>
            <div className="relative">
              <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
              <Input
                id="confirm-key-step2"
                value={step2Data.K}
                onChange={(e) => setStep2Data({ ...step2Data, K: e.target.value })}
                className="pl-10 font-mono text-sm"
                placeholder="Schlüssel aus Schritt 1"
                required
                data-testid="input-confirmation-key"
              />
            </div>
            {confirmationKey && (
              <p className="text-xs text-muted-foreground">
                Automatisch ausgefüllt aus Schritt 1
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={loading}
            data-testid="button-confirm-step2"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Bestätigung läuft...
              </>
            ) : (
              "Registrierung bestätigen"
            )}
          </Button>
        </form>
      </Card>
    </div>
  );
}
