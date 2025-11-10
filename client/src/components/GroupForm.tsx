import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Key, List, Plus, Edit, Users } from "lucide-react";
import type { 
  GroupListRequest, 
  GroupListResponse, 
  GroupAddRequest, 
  GroupAddResponse,
  GroupEditRequest,
  GroupEditResponse
} from "@shared/api-types";

interface Props {
  onResponse: (response: GroupListResponse | GroupAddResponse | GroupEditResponse, request: GroupListRequest | GroupAddRequest | GroupEditRequest, endpoint: string) => void;
  authToken?: string;
}

export function GroupForm({ onResponse, authToken }: Props) {
  const [loading, setLoading] = useState(false);

  const [listData, setListData] = useState<GroupListRequest>({
    A: authToken || "",
    Q: "",
    O: 0,
    L: 20,
  });

  const [addData, setAddData] = useState<GroupAddRequest>({
    A: authToken || "",
    N: "",
    D: "",
    P: 0,
  });

  const [editData, setEditData] = useState<GroupEditRequest>({
    A: authToken || "",
    I: 0,
    N: "",
    D: "",
    P: 0,
  });

  useEffect(() => {
    if (authToken) {
      setListData((prev) => ({ ...prev, A: authToken }));
      setAddData((prev) => ({ ...prev, A: authToken }));
      setEditData((prev) => ({ ...prev, A: authToken }));
    }
  }, [authToken]);

  const handleListSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload: any = { A: listData.A };
      if (listData.Q) payload.Q = listData.Q;
      if (listData.O !== undefined) payload.O = listData.O;
      if (listData.L !== undefined) payload.L = listData.L;

      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/GL", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: GroupListResponse = await response.json();
      onResponse(data, payload, "/GL");
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        listData,
        "/GL"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload: any = { A: addData.A, N: addData.N };
      if (addData.D) payload.D = addData.D;
      if (addData.P !== undefined) payload.P = addData.P;

      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/GA", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: GroupAddResponse = await response.json();
      onResponse(data, payload, "/GA");
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        addData,
        "/GA"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload: any = { A: editData.A, I: editData.I };
      if (editData.N) payload.N = editData.N;
      if (editData.D) payload.D = editData.D;
      if (editData.P !== undefined) payload.P = editData.P;

      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/GE", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: GroupEditResponse = await response.json();
      onResponse(data, payload, "/GE");
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        editData,
        "/GE"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
        <Users className="h-5 w-5" />
        Gruppen (GL, GA, GE)
      </h2>
      
      <Tabs defaultValue="list">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="list" className="flex items-center gap-2" data-testid="tab-group-list">
            <List className="h-4 w-4" />
            Liste (GL)
          </TabsTrigger>
          <TabsTrigger value="add" className="flex items-center gap-2" data-testid="tab-group-add">
            <Plus className="h-4 w-4" />
            Erstellen (GA)
          </TabsTrigger>
          <TabsTrigger value="edit" className="flex items-center gap-2" data-testid="tab-group-edit">
            <Edit className="h-4 w-4" />
            Bearbeiten (GE)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list">
          <form onSubmit={handleListSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="gl-auth" className="text-sm font-medium">
                Auth-Token (A) *
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="gl-auth"
                  value={listData.A}
                  onChange={(e) => setListData({ ...listData, A: e.target.value })}
                  className="pl-10 font-mono text-sm"
                  required
                  data-testid="input-gl-auth"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="gl-query" className="text-sm font-medium">
                Suchabfrage (Q)
              </Label>
              <Input
                id="gl-query"
                value={listData.Q}
                onChange={(e) => setListData({ ...listData, Q: e.target.value })}
                placeholder="Suchbegriff"
                data-testid="input-gl-query"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="gl-offset" className="text-sm font-medium">
                  Offset (O)
                </Label>
                <Input
                  id="gl-offset"
                  type="number"
                  value={listData.O}
                  onChange={(e) => setListData({ ...listData, O: parseInt(e.target.value) || 0 })}
                  data-testid="input-gl-offset"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="gl-limit" className="text-sm font-medium">
                  Limit (L)
                </Label>
                <Input
                  id="gl-limit"
                  type="number"
                  value={listData.L}
                  onChange={(e) => setListData({ ...listData, L: parseInt(e.target.value) || 20 })}
                  data-testid="input-gl-limit"
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading} data-testid="button-gl-submit">
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Laden...</> : <><List className="mr-2 h-4 w-4" />Gruppen abrufen</>}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="add">
          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="ga-auth" className="text-sm font-medium">
                Auth-Token (A) *
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="ga-auth"
                  value={addData.A}
                  onChange={(e) => setAddData({ ...addData, A: e.target.value })}
                  className="pl-10 font-mono text-sm"
                  required
                  data-testid="input-ga-auth"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="ga-name" className="text-sm font-medium">
                Gruppenname (N) *
              </Label>
              <Input
                id="ga-name"
                value={addData.N}
                onChange={(e) => setAddData({ ...addData, N: e.target.value })}
                required
                data-testid="input-ga-name"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="ga-desc" className="text-sm font-medium">
                Beschreibung (D)
              </Label>
              <Textarea
                id="ga-desc"
                value={addData.D}
                onChange={(e) => setAddData({ ...addData, D: e.target.value })}
                rows={3}
                data-testid="input-ga-desc"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="ga-privacy" className="text-sm font-medium">
                Privatsphäre (P)
              </Label>
              <Input
                id="ga-privacy"
                type="number"
                value={addData.P}
                onChange={(e) => setAddData({ ...addData, P: parseInt(e.target.value) || 0 })}
                data-testid="input-ga-privacy"
              />
              <p className="text-xs text-muted-foreground">0=privat, 1=öffentlich</p>
            </div>

            <Button type="submit" className="w-full" disabled={loading} data-testid="button-ga-submit">
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Erstellen...</> : <><Plus className="mr-2 h-4 w-4" />Gruppe erstellen</>}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="edit">
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="ge-auth" className="text-sm font-medium">
                Auth-Token (A) *
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="ge-auth"
                  value={editData.A}
                  onChange={(e) => setEditData({ ...editData, A: e.target.value })}
                  className="pl-10 font-mono text-sm"
                  required
                  data-testid="input-ge-auth"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="ge-id" className="text-sm font-medium">
                Gruppen-ID (I) *
              </Label>
              <Input
                id="ge-id"
                type="number"
                value={editData.I}
                onChange={(e) => setEditData({ ...editData, I: parseInt(e.target.value) || 0 })}
                required
                data-testid="input-ge-id"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="ge-name" className="text-sm font-medium">
                Neuer Name (N)
              </Label>
              <Input
                id="ge-name"
                value={editData.N}
                onChange={(e) => setEditData({ ...editData, N: e.target.value })}
                data-testid="input-ge-name"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="ge-desc" className="text-sm font-medium">
                Neue Beschreibung (D)
              </Label>
              <Textarea
                id="ge-desc"
                value={editData.D}
                onChange={(e) => setEditData({ ...editData, D: e.target.value })}
                rows={3}
                data-testid="input-ge-desc"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="ge-privacy" className="text-sm font-medium">
                Privatsphäre (P)
              </Label>
              <Input
                id="ge-privacy"
                type="number"
                value={editData.P}
                onChange={(e) => setEditData({ ...editData, P: parseInt(e.target.value) || 0 })}
                data-testid="input-ge-privacy"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading} data-testid="button-ge-submit">
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Aktualisieren...</> : <><Edit className="mr-2 h-4 w-4" />Gruppe bearbeiten</>}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
