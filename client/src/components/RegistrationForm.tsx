import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Loader2, Mail, User, Key } from "lucide-react";
import type { RegistrationRequest, RegistrationResponse } from "@shared/api-types";

interface Props {
  onResponse: (response: RegistrationResponse, request: RegistrationRequest) => void;
}

export function RegistrationForm({ onResponse }: Props) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<RegistrationRequest>({
    E: "",
    U: "",
    P: "",
    L: "de",
  });

  const fillTestData = () => {
    setFormData({
      E: "test.user@example.com",
      U: "TestUser123",
      P: "TestPass123!",
      L: "de",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/R", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      onResponse(data, formData);
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        formData
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">Benutzerregistrierung</h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={fillTestData}
          data-testid="button-fill-test-data"
        >
          Test-Daten füllen
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="reg-email" className="text-sm font-medium">
            E-Mail
          </Label>
          <div className="relative">
            <Mail className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            <Input
              id="reg-email"
              type="email"
              value={formData.E}
              onChange={(e) => setFormData({ ...formData, E: e.target.value })}
              className="pl-10"
              placeholder="user@example.com"
              required
              data-testid="input-email"
            />
          </div>
        </div>

        <div className="space-y-1">
          <Label htmlFor="reg-username" className="text-sm font-medium">
            Benutzername
          </Label>
          <div className="relative">
            <User className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            <Input
              id="reg-username"
              value={formData.U}
              onChange={(e) => setFormData({ ...formData, U: e.target.value })}
              className="pl-10"
              placeholder="3-32 Zeichen (a-z, A-Z, 0-9, _, -, .)"
              minLength={3}
              maxLength={32}
              required
              data-testid="input-username"
            />
          </div>
          <p className="text-xs text-muted-foreground">Länge: 3-32, erlaubte Zeichen: a-z, A-Z, 0-9, "_", "-", "."</p>
        </div>

        <div className="space-y-1">
          <Label htmlFor="reg-password" className="text-sm font-medium">
            Passwort
          </Label>
          <div className="relative">
            <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            <Input
              id="reg-password"
              type="password"
              value={formData.P}
              onChange={(e) => setFormData({ ...formData, P: e.target.value })}
              className="pl-10"
              placeholder="8-32 Zeichen"
              minLength={8}
              maxLength={32}
              required
              data-testid="input-password"
            />
          </div>
          <p className="text-xs text-muted-foreground">Länge: 8-32 Zeichen</p>
        </div>

        <div className="space-y-1">
          <Label htmlFor="reg-language" className="text-sm font-medium">
            Sprache (optional)
          </Label>
          <Select
            value={formData.L}
            onValueChange={(value) => setFormData({ ...formData, L: value })}
          >
            <SelectTrigger id="reg-language" data-testid="select-language">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="de">Deutsch (de)</SelectItem>
              <SelectItem value="en">English (en)</SelectItem>
              <SelectItem value="fr">Français (fr)</SelectItem>
              <SelectItem value="es">Español (es)</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">2-Buchstaben Sprachcode</p>
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={loading}
          data-testid="button-register"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Registrierung läuft...
            </>
          ) : (
            "Registrieren"
          )}
        </Button>
      </form>
    </Card>
  );
}
