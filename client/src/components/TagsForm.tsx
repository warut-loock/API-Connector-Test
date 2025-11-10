import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Key, List, Plus, Edit, Tag } from "lucide-react";
import type { 
  TagListRequest, 
  TagListResponse, 
  TagAddRequest, 
  TagAddResponse,
  TagEditRequest,
  TagEditResponse
} from "@shared/api-types";

interface Props {
  onResponse: (response: TagListResponse | TagAddResponse | TagEditResponse, request: TagListRequest | TagAddRequest | TagEditRequest, endpoint: string) => void;
  authToken?: string;
}

export function TagsForm({ onResponse, authToken }: Props) {
  const [loading, setLoading] = useState(false);

  const [listData, setListData] = useState<TagListRequest>({
    A: authToken || "",
    Q: "",
  });

  const [addData, setAddData] = useState<TagAddRequest>({
    A: authToken || "",
    N: "",
  });

  const [editData, setEditData] = useState<TagEditRequest>({
    A: authToken || "",
    I: 0,
    N: "",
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

      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/TL", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: TagListResponse = await response.json();
      onResponse(data, payload, "/TL");
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        listData,
        "/TL"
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

      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/TA", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: TagAddResponse = await response.json();
      onResponse(data, payload, "/TA");
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        addData,
        "/TA"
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

      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/TE", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: TagEditResponse = await response.json();
      onResponse(data, payload, "/TE");
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        editData,
        "/TE"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
        <Tag className="h-5 w-5" />
        Tags (TL, TA, TE)
      </h2>
      
      <Tabs defaultValue="list">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="list" className="flex items-center gap-2" data-testid="tab-tags-list">
            <List className="h-4 w-4" />
            Liste (TL)
          </TabsTrigger>
          <TabsTrigger value="add" className="flex items-center gap-2" data-testid="tab-tags-add">
            <Plus className="h-4 w-4" />
            Erstellen (TA)
          </TabsTrigger>
          <TabsTrigger value="edit" className="flex items-center gap-2" data-testid="tab-tags-edit">
            <Edit className="h-4 w-4" />
            Bearbeiten (TE)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list">
          <form onSubmit={handleListSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="tl-auth" className="text-sm font-medium">
                Auth-Token (A) *
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="tl-auth"
                  value={listData.A}
                  onChange={(e) => setListData({ ...listData, A: e.target.value })}
                  className="pl-10 font-mono text-sm"
                  required
                  data-testid="input-tl-auth"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="tl-query" className="text-sm font-medium">
                Suchabfrage (Q)
              </Label>
              <Input
                id="tl-query"
                value={listData.Q}
                onChange={(e) => setListData({ ...listData, Q: e.target.value })}
                placeholder="Suchbegriff"
                data-testid="input-tl-query"
              />
              <p className="text-xs text-muted-foreground">Optional: Suche nach Tag-Namen</p>
            </div>

            <Button type="submit" className="w-full" disabled={loading} data-testid="button-tl-submit">
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Laden...</> : <><List className="mr-2 h-4 w-4" />Tags abrufen</>}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="add">
          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="ta-auth" className="text-sm font-medium">
                Auth-Token (A) *
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="ta-auth"
                  value={addData.A}
                  onChange={(e) => setAddData({ ...addData, A: e.target.value })}
                  className="pl-10 font-mono text-sm"
                  required
                  data-testid="input-ta-auth"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="ta-name" className="text-sm font-medium">
                Tag-Name (N) *
              </Label>
              <Input
                id="ta-name"
                value={addData.N}
                onChange={(e) => setAddData({ ...addData, N: e.target.value })}
                placeholder="z.B. Fotografie, Reisen, Coding"
                required
                data-testid="input-ta-name"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading} data-testid="button-ta-submit">
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Erstellen...</> : <><Plus className="mr-2 h-4 w-4" />Tag erstellen</>}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="edit">
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="te-auth" className="text-sm font-medium">
                Auth-Token (A) *
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="te-auth"
                  value={editData.A}
                  onChange={(e) => setEditData({ ...editData, A: e.target.value })}
                  className="pl-10 font-mono text-sm"
                  required
                  data-testid="input-te-auth"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="te-id" className="text-sm font-medium">
                Tag-ID (I) *
              </Label>
              <Input
                id="te-id"
                type="number"
                value={editData.I}
                onChange={(e) => setEditData({ ...editData, I: parseInt(e.target.value) || 0 })}
                required
                data-testid="input-te-id"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="te-name" className="text-sm font-medium">
                Neuer Name (N)
              </Label>
              <Input
                id="te-name"
                value={editData.N}
                onChange={(e) => setEditData({ ...editData, N: e.target.value })}
                placeholder="Neuer Tag-Name"
                data-testid="input-te-name"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading} data-testid="button-te-submit">
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Aktualisieren...</> : <><Edit className="mr-2 h-4 w-4" />Tag bearbeiten</>}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
