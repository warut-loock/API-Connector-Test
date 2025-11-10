import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Key, List, Plus, Edit } from "lucide-react";
import type { 
  BlogListRequest, 
  BlogListResponse, 
  BlogAddRequest, 
  BlogAddResponse,
  BlogEditRequest,
  BlogEditResponse
} from "@shared/api-types";

interface Props {
  onResponse: (response: BlogListResponse | BlogAddResponse | BlogEditResponse, request: BlogListRequest | BlogAddRequest | BlogEditRequest, endpoint: string) => void;
  authToken?: string;
}

export function BlogForm({ onResponse, authToken }: Props) {
  const [loading, setLoading] = useState(false);

  const [listData, setListData] = useState<BlogListRequest>({
    A: authToken || "",
    Q: "",
    O: 0,
    L: 20,
  });

  const [addData, setAddData] = useState<BlogAddRequest>({
    A: authToken || "",
    N: "",
    D: "",
    P: 0,
  });

  const [editData, setEditData] = useState<BlogEditRequest>({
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

      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/BL", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: BlogListResponse = await response.json();
      onResponse(data, payload, "/BL");
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        listData,
        "/BL"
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

      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/BA", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: BlogAddResponse = await response.json();
      onResponse(data, payload, "/BA");
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        addData,
        "/BA"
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

      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/BE", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: BlogEditResponse = await response.json();
      onResponse(data, payload, "/BE");
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        editData,
        "/BE"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold mb-6">Blogs (BL, BA, BE)</h2>
      
      <Tabs defaultValue="list">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="list" className="flex items-center gap-2" data-testid="tab-blog-list">
            <List className="h-4 w-4" />
            Liste (BL)
          </TabsTrigger>
          <TabsTrigger value="add" className="flex items-center gap-2" data-testid="tab-blog-add">
            <Plus className="h-4 w-4" />
            Erstellen (BA)
          </TabsTrigger>
          <TabsTrigger value="edit" className="flex items-center gap-2" data-testid="tab-blog-edit">
            <Edit className="h-4 w-4" />
            Bearbeiten (BE)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list">
          <form onSubmit={handleListSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="bl-auth" className="text-sm font-medium">
                Auth-Token (A) *
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="bl-auth"
                  value={listData.A}
                  onChange={(e) => setListData({ ...listData, A: e.target.value })}
                  className="pl-10 font-mono text-sm"
                  required
                  data-testid="input-bl-auth"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="bl-query" className="text-sm font-medium">
                Suchabfrage (Q)
              </Label>
              <Input
                id="bl-query"
                value={listData.Q}
                onChange={(e) => setListData({ ...listData, Q: e.target.value })}
                placeholder="Suchbegriff"
                data-testid="input-bl-query"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="bl-offset" className="text-sm font-medium">
                  Offset (O)
                </Label>
                <Input
                  id="bl-offset"
                  type="number"
                  value={listData.O}
                  onChange={(e) => setListData({ ...listData, O: parseInt(e.target.value) || 0 })}
                  data-testid="input-bl-offset"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="bl-limit" className="text-sm font-medium">
                  Limit (L)
                </Label>
                <Input
                  id="bl-limit"
                  type="number"
                  value={listData.L}
                  onChange={(e) => setListData({ ...listData, L: parseInt(e.target.value) || 20 })}
                  data-testid="input-bl-limit"
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading} data-testid="button-bl-submit">
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Laden...</> : <><List className="mr-2 h-4 w-4" />Blogs abrufen</>}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="add">
          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="ba-auth" className="text-sm font-medium">
                Auth-Token (A) *
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="ba-auth"
                  value={addData.A}
                  onChange={(e) => setAddData({ ...addData, A: e.target.value })}
                  className="pl-10 font-mono text-sm"
                  required
                  data-testid="input-ba-auth"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="ba-name" className="text-sm font-medium">
                Blog-Name (N) *
              </Label>
              <Input
                id="ba-name"
                value={addData.N}
                onChange={(e) => setAddData({ ...addData, N: e.target.value })}
                required
                data-testid="input-ba-name"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="ba-desc" className="text-sm font-medium">
                Beschreibung (D)
              </Label>
              <Textarea
                id="ba-desc"
                value={addData.D}
                onChange={(e) => setAddData({ ...addData, D: e.target.value })}
                rows={3}
                data-testid="input-ba-desc"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="ba-privacy" className="text-sm font-medium">
                Privatsphäre (P)
              </Label>
              <Input
                id="ba-privacy"
                type="number"
                value={addData.P}
                onChange={(e) => setAddData({ ...addData, P: parseInt(e.target.value) || 0 })}
                data-testid="input-ba-privacy"
              />
              <p className="text-xs text-muted-foreground">0=privat, 1=öffentlich</p>
            </div>

            <Button type="submit" className="w-full" disabled={loading} data-testid="button-ba-submit">
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Erstellen...</> : <><Plus className="mr-2 h-4 w-4" />Blog erstellen</>}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="edit">
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="be-auth" className="text-sm font-medium">
                Auth-Token (A) *
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="be-auth"
                  value={editData.A}
                  onChange={(e) => setEditData({ ...editData, A: e.target.value })}
                  className="pl-10 font-mono text-sm"
                  required
                  data-testid="input-be-auth"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="be-id" className="text-sm font-medium">
                Blog-ID (I) *
              </Label>
              <Input
                id="be-id"
                type="number"
                value={editData.I}
                onChange={(e) => setEditData({ ...editData, I: parseInt(e.target.value) || 0 })}
                required
                data-testid="input-be-id"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="be-name" className="text-sm font-medium">
                Neuer Name (N)
              </Label>
              <Input
                id="be-name"
                value={editData.N}
                onChange={(e) => setEditData({ ...editData, N: e.target.value })}
                data-testid="input-be-name"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="be-desc" className="text-sm font-medium">
                Neue Beschreibung (D)
              </Label>
              <Textarea
                id="be-desc"
                value={editData.D}
                onChange={(e) => setEditData({ ...editData, D: e.target.value })}
                rows={3}
                data-testid="input-be-desc"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="be-privacy" className="text-sm font-medium">
                Privatsphäre (P)
              </Label>
              <Input
                id="be-privacy"
                type="number"
                value={editData.P}
                onChange={(e) => setEditData({ ...editData, P: parseInt(e.target.value) || 0 })}
                data-testid="input-be-privacy"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading} data-testid="button-be-submit">
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Aktualisieren...</> : <><Edit className="mr-2 h-4 w-4" />Blog bearbeiten</>}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
