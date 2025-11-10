import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Key, Search, Edit, User } from "lucide-react";
import type { 
  ProfileSearchRequest, 
  ProfileSearchResponse, 
  ProfileModifyRequest, 
  ProfileModifyResponse 
} from "@shared/api-types";

interface Props {
  onResponse: (response: ProfileSearchResponse | ProfileModifyResponse, request: ProfileSearchRequest | ProfileModifyRequest, endpoint: string) => void;
  authToken?: string;
}

export function ProfileForm({ onResponse, authToken }: Props) {
  const [loading, setLoading] = useState(false);

  const [searchData, setSearchData] = useState<ProfileSearchRequest>({
    A: authToken || "",
    Q: "",
    U: "",
    I: undefined,
  });

  const [modifyData, setModifyData] = useState<ProfileModifyRequest>({
    A: authToken || "",
    N: "",
    D: "",
    A_URL: "",
    C_URL: "",
  });

  useEffect(() => {
    if (authToken) {
      setSearchData((prev) => ({ ...prev, A: authToken }));
      setModifyData((prev) => ({ ...prev, A: authToken }));
    }
  }, [authToken]);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload: any = { A: searchData.A };
      if (searchData.Q) payload.Q = searchData.Q;
      if (searchData.U) payload.U = searchData.U;
      if (searchData.I !== undefined && searchData.I !== null) payload.I = searchData.I;

      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/PS", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: ProfileSearchResponse = await response.json();
      onResponse(data, payload, "/PS");
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        searchData,
        "/PS"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleModifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload: any = { A: modifyData.A };
      if (modifyData.N) payload.N = modifyData.N;
      if (modifyData.D) payload.D = modifyData.D;
      if (modifyData.A_URL) payload.A_URL = modifyData.A_URL;
      if (modifyData.C_URL) payload.C_URL = modifyData.C_URL;

      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/PM", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: ProfileModifyResponse = await response.json();
      onResponse(data, payload, "/PM");
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        modifyData,
        "/PM"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold mb-6">Profile (PS, PM)</h2>
      
      <Tabs defaultValue="search">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="search" className="flex items-center gap-2" data-testid="tab-profile-search">
            <Search className="h-4 w-4" />
            Profil suchen (PS)
          </TabsTrigger>
          <TabsTrigger value="modify" className="flex items-center gap-2" data-testid="tab-profile-modify">
            <Edit className="h-4 w-4" />
            Profil ändern (PM)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="search">
          <form onSubmit={handleSearchSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="ps-auth" className="text-sm font-medium">
                Auth-Token (A) *
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="ps-auth"
                  value={searchData.A}
                  onChange={(e) => setSearchData({ ...searchData, A: e.target.value })}
                  className="pl-10 font-mono text-sm"
                  placeholder="Auth-Token aus Login"
                  required
                  data-testid="input-ps-auth"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="ps-query" className="text-sm font-medium">
                Suchabfrage (Q)
              </Label>
              <Input
                id="ps-query"
                value={searchData.Q}
                onChange={(e) => setSearchData({ ...searchData, Q: e.target.value })}
                placeholder="Suchbegriff"
                data-testid="input-ps-query"
              />
              <p className="text-xs text-muted-foreground">Optional: Suche nach Name oder Beschreibung</p>
            </div>

            <div className="space-y-1">
              <Label htmlFor="ps-username" className="text-sm font-medium">
                Benutzername (U)
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="ps-username"
                  value={searchData.U}
                  onChange={(e) => setSearchData({ ...searchData, U: e.target.value })}
                  className="pl-10"
                  placeholder="Benutzername"
                  data-testid="input-ps-username"
                />
              </div>
              <p className="text-xs text-muted-foreground">Optional: Suche nach spezifischem Benutzername</p>
            </div>

            <div className="space-y-1">
              <Label htmlFor="ps-id" className="text-sm font-medium">
                Benutzer-ID (I)
              </Label>
              <Input
                id="ps-id"
                type="number"
                value={searchData.I || ""}
                onChange={(e) => setSearchData({ ...searchData, I: e.target.value ? parseInt(e.target.value) : undefined })}
                placeholder="12345"
                data-testid="input-ps-id"
              />
              <p className="text-xs text-muted-foreground">Optional: Suche nach Benutzer-ID</p>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={loading}
              data-testid="button-ps-submit"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Suche läuft...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Profile suchen
                </>
              )}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="modify">
          <form onSubmit={handleModifySubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="pm-auth" className="text-sm font-medium">
                Auth-Token (A) *
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="pm-auth"
                  value={modifyData.A}
                  onChange={(e) => setModifyData({ ...modifyData, A: e.target.value })}
                  className="pl-10 font-mono text-sm"
                  placeholder="Auth-Token aus Login"
                  required
                  data-testid="input-pm-auth"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="pm-name" className="text-sm font-medium">
                Anzeigename (N)
              </Label>
              <Input
                id="pm-name"
                value={modifyData.N}
                onChange={(e) => setModifyData({ ...modifyData, N: e.target.value })}
                placeholder="Max Mustermann"
                maxLength={64}
                data-testid="input-pm-name"
              />
              <p className="text-xs text-muted-foreground">Optional: Öffentlicher Anzeigename (max. 64 Zeichen)</p>
            </div>

            <div className="space-y-1">
              <Label htmlFor="pm-description" className="text-sm font-medium">
                Beschreibung (D)
              </Label>
              <Textarea
                id="pm-description"
                value={modifyData.D}
                onChange={(e) => setModifyData({ ...modifyData, D: e.target.value })}
                placeholder="Über mich..."
                maxLength={512}
                rows={3}
                data-testid="input-pm-description"
              />
              <p className="text-xs text-muted-foreground">Optional: Profilbeschreibung (max. 512 Zeichen)</p>
            </div>

            <div className="space-y-1">
              <Label htmlFor="pm-avatar" className="text-sm font-medium">
                Avatar-URL (A_URL)
              </Label>
              <Input
                id="pm-avatar"
                value={modifyData.A_URL}
                onChange={(e) => setModifyData({ ...modifyData, A_URL: e.target.value })}
                placeholder="https://example.com/avatar.png"
                data-testid="input-pm-avatar"
              />
              <p className="text-xs text-muted-foreground">Optional: URL zum Profilbild</p>
            </div>

            <div className="space-y-1">
              <Label htmlFor="pm-cover" className="text-sm font-medium">
                Cover-URL (C_URL)
              </Label>
              <Input
                id="pm-cover"
                value={modifyData.C_URL}
                onChange={(e) => setModifyData({ ...modifyData, C_URL: e.target.value })}
                placeholder="https://example.com/cover.png"
                data-testid="input-pm-cover"
              />
              <p className="text-xs text-muted-foreground">Optional: URL zum Titelbild</p>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={loading}
              data-testid="button-pm-submit"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Speichern...
                </>
              ) : (
                <>
                  <Edit className="mr-2 h-4 w-4" />
                  Profil aktualisieren
                </>
              )}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
