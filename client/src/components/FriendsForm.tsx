import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Key, List, UserPlus, UserX, User } from "lucide-react";
import type { 
  FriendListRequest, 
  FriendListResponse, 
  FriendAddRequest, 
  FriendAddResponse,
  FriendEditRequest,
  FriendEditResponse
} from "@shared/api-types";

interface Props {
  onResponse: (response: FriendListResponse | FriendAddResponse | FriendEditResponse, request: FriendListRequest | FriendAddRequest | FriendEditRequest, endpoint: string) => void;
  authToken?: string;
}

export function FriendsForm({ onResponse, authToken }: Props) {
  const [loading, setLoading] = useState(false);

  const [listData, setListData] = useState<FriendListRequest>({
    A: authToken || "",
    O: 0,
    L: 20,
  });

  const [addData, setAddData] = useState<FriendAddRequest>({
    A: authToken || "",
    U: "",
    I: undefined,
    M: "",
  });

  const [editData, setEditData] = useState<FriendEditRequest>({
    A: authToken || "",
    I: 0,
    A_TYPE: "",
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
      if (listData.O !== undefined) payload.O = listData.O;
      if (listData.L !== undefined) payload.L = listData.L;

      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/FL", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: FriendListResponse = await response.json();
      onResponse(data, payload, "/FL");
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        listData,
        "/FL"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload: any = { A: addData.A };
      if (addData.U) payload.U = addData.U;
      if (addData.I !== undefined && addData.I !== null) payload.I = addData.I;
      if (addData.M) payload.M = addData.M;

      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/FA", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: FriendAddResponse = await response.json();
      onResponse(data, payload, "/FA");
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        addData,
        "/FA"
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
      if (editData.A_TYPE) payload.A_TYPE = editData.A_TYPE;

      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/FE", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: FriendEditResponse = await response.json();
      onResponse(data, payload, "/FE");
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        editData,
        "/FE"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
        <User className="h-5 w-5" />
        Freunde (FL, FA, FE)
      </h2>
      
      <Tabs defaultValue="list">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="list" className="flex items-center gap-2" data-testid="tab-friends-list">
            <List className="h-4 w-4" />
            Liste (FL)
          </TabsTrigger>
          <TabsTrigger value="add" className="flex items-center gap-2" data-testid="tab-friends-add">
            <UserPlus className="h-4 w-4" />
            Hinzufügen (FA)
          </TabsTrigger>
          <TabsTrigger value="edit" className="flex items-center gap-2" data-testid="tab-friends-edit">
            <UserX className="h-4 w-4" />
            Verwalten (FE)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list">
          <form onSubmit={handleListSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="fl-auth" className="text-sm font-medium">
                Auth-Token (A) *
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="fl-auth"
                  value={listData.A}
                  onChange={(e) => setListData({ ...listData, A: e.target.value })}
                  className="pl-10 font-mono text-sm"
                  required
                  data-testid="input-fl-auth"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="fl-offset" className="text-sm font-medium">
                  Offset (O)
                </Label>
                <Input
                  id="fl-offset"
                  type="number"
                  value={listData.O}
                  onChange={(e) => setListData({ ...listData, O: parseInt(e.target.value) || 0 })}
                  data-testid="input-fl-offset"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="fl-limit" className="text-sm font-medium">
                  Limit (L)
                </Label>
                <Input
                  id="fl-limit"
                  type="number"
                  value={listData.L}
                  onChange={(e) => setListData({ ...listData, L: parseInt(e.target.value) || 20 })}
                  data-testid="input-fl-limit"
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading} data-testid="button-fl-submit">
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Laden...</> : <><List className="mr-2 h-4 w-4" />Freunde abrufen</>}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="add">
          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="fa-auth" className="text-sm font-medium">
                Auth-Token (A) *
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="fa-auth"
                  value={addData.A}
                  onChange={(e) => setAddData({ ...addData, A: e.target.value })}
                  className="pl-10 font-mono text-sm"
                  required
                  data-testid="input-fa-auth"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="fa-username" className="text-sm font-medium">
                Benutzername (U)
              </Label>
              <Input
                id="fa-username"
                value={addData.U}
                onChange={(e) => setAddData({ ...addData, U: e.target.value })}
                placeholder="Benutzername des Freundes"
                data-testid="input-fa-username"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="fa-id" className="text-sm font-medium">
                Benutzer-ID (I)
              </Label>
              <Input
                id="fa-id"
                type="number"
                value={addData.I || ""}
                onChange={(e) => setAddData({ ...addData, I: e.target.value ? parseInt(e.target.value) : undefined })}
                placeholder="12345"
                data-testid="input-fa-id"
              />
              <p className="text-xs text-muted-foreground">Alternative zu Benutzername</p>
            </div>

            <div className="space-y-1">
              <Label htmlFor="fa-message" className="text-sm font-medium">
                Nachricht (M)
              </Label>
              <Textarea
                id="fa-message"
                value={addData.M}
                onChange={(e) => setAddData({ ...addData, M: e.target.value })}
                placeholder="Freundschaftsanfrage-Nachricht..."
                rows={3}
                data-testid="input-fa-message"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading} data-testid="button-fa-submit">
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Senden...</> : <><UserPlus className="mr-2 h-4 w-4" />Freund hinzufügen</>}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="edit">
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="fe-auth" className="text-sm font-medium">
                Auth-Token (A) *
              </Label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  id="fe-auth"
                  value={editData.A}
                  onChange={(e) => setEditData({ ...editData, A: e.target.value })}
                  className="pl-10 font-mono text-sm"
                  required
                  data-testid="input-fe-auth"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="fe-id" className="text-sm font-medium">
                Freund-ID (I) *
              </Label>
              <Input
                id="fe-id"
                type="number"
                value={editData.I}
                onChange={(e) => setEditData({ ...editData, I: parseInt(e.target.value) || 0 })}
                required
                data-testid="input-fe-id"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="fe-action" className="text-sm font-medium">
                Aktion (A_TYPE)
              </Label>
              <Input
                id="fe-action"
                value={editData.A_TYPE}
                onChange={(e) => setEditData({ ...editData, A_TYPE: e.target.value })}
                placeholder="remove, block, accept, etc."
                data-testid="input-fe-action"
              />
              <p className="text-xs text-muted-foreground">z.B. "remove" zum Entfernen, "block" zum Blockieren</p>
            </div>

            <Button type="submit" className="w-full" disabled={loading} data-testid="button-fe-submit">
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Aktualisieren...</> : <><UserX className="mr-2 h-4 w-4" />Freundschaft verwalten</>}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
