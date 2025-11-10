import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Key, Upload, X, Plus, FileText, Link as LinkIcon, Music, Video } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { PostContentRequest, PostContentResponse } from "@shared/api-types";
import { PERMISSION_TYPES, SEND_TYPES, WHERE_TO_PUT_TYPES } from "@shared/api-types";

interface Props {
  onResponse: (response: PostContentResponse, request: PostContentRequest) => void;
  authToken?: string;
  executeRequest?: <T = any>(
    endpoint: string,
    url: string,
    method: string,
    payload?: any,
    options?: { authToken?: string; skipAuth?: boolean }
  ) => Promise<T | null>;
}

export function PostContentForm({ onResponse, authToken, executeRequest }: Props) {
  const [loading, setLoading] = useState(false);
  const [contentType, setContentType] = useState<"text" | "link" | "audio" | "video">("text");
  const [file, setFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    A: authToken || "",
    N: "",
    D: "",
    M: "",
    C: "",
  });

  useEffect(() => {
    if (authToken) {
      setFormData((prev) => ({ ...prev, A: authToken }));
    }
  }, [authToken]);
  
  const [tags, setTags] = useState<(string | number)[]>([]);
  const [currentTag, setCurrentTag] = useState("");
  
  const [permissions, setPermissions] = useState<Array<{ type: string; ids: string }>>([]);
  const [sendTo, setSendTo] = useState<Array<{ type: string; value: string }>>([]);
  const [whereToPut, setWhereToPut] = useState<Array<{ type: string; ids: string }>>([]);

  const fillTestData = () => {
    setFormData({
      A: authToken || "dXNlckBleGFtcGxlLmNvbTpzZWNyZXQ",
      N: "Grillabend Baggersee",
      D: "Wir als wir mit Freunden beim Grillen am See waren",
      M: "Das war ein toller Tag! Schönes Wetter, gutes Essen und tolle Gesellschaft.",
      C: "Dies ist ein Testbeitrag mit interessantem Inhalt.",
    });
    setTags(["grillen", 1254, 76433, "freunde"]);
    setPermissions([
      { type: "3", ids: "123142,46242,4134536" },
      { type: "4", ids: "7423742,37624492" },
    ]);
  };

  const addTag = () => {
    if (currentTag.trim()) {
      const tag = isNaN(Number(currentTag)) ? currentTag.trim() : Number(currentTag);
      setTags([...tags, tag]);
      setCurrentTag("");
    }
  };

  const removeTag = (index: number) => {
    setTags(tags.filter((_, i) => i !== index));
  };

  const addPermission = () => {
    setPermissions([...permissions, { type: "0", ids: "" }]);
  };

  const addSendTo = () => {
    setSendTo([...sendTo, { type: "0", value: "" }]);
  };

  const addWhereToPut = () => {
    setWhereToPut([...whereToPut, { type: "0", ids: "" }]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const requestBody: any = {
        A: formData.A,
        C: contentType === "text" || contentType === "link" ? formData.C : file?.name || "",
        N: formData.N || undefined,
        D: formData.D || undefined,
        M: formData.M || undefined,
      };

      if (tags.length > 0) {
        requestBody.T = tags;
      }

      if (permissions.length > 0) {
        requestBody.P = {};
        permissions.forEach((perm) => {
          if (perm.ids) {
            const ids = perm.ids.split(",").map((id) => Number(id.trim())).filter((id) => !isNaN(id));
            if (ids.length > 0) {
              requestBody.P[perm.type] = ids;
            }
          }
        });
      }

      if (sendTo.length > 0) {
        requestBody.S = {};
        sendTo.forEach((send) => {
          if (send.value) {
            if (send.type.startsWith("9")) {
              requestBody.S[send.type] = send.value;
            } else {
              const ids = send.value.split(",").map((id) => Number(id.trim())).filter((id) => !isNaN(id));
              if (ids.length > 0) {
                requestBody.S[send.type] = ids;
              }
            }
          }
        });
      }

      if (whereToPut.length > 0) {
        requestBody.W = {};
        whereToPut.forEach((where) => {
          if (where.ids) {
            const ids = where.ids.split(",").map((id) => Number(id.trim())).filter((id) => !isNaN(id));
            if (ids.length > 0) {
              requestBody.W[where.type] = ids;
            }
          }
        });
      }

      if (executeRequest) {
        await executeRequest<PostContentResponse>(
          "/PC",
          "https://appdev1.mkdev.eu/rapi.v1/PC",
          "POST",
          requestBody,
          { authToken: formData.A || undefined }
        );
      } else {
        const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/PC", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody),
        });

        const data: PostContentResponse = await response.json();
        onResponse(data, requestBody);
      }
    } catch (error) {
      if (!executeRequest) {
        onResponse(
          { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
          { A: formData.A, C: formData.C }
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">Inhalt posten</h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={fillTestData}
          data-testid="button-fill-post-test-data"
        >
          Test-Daten füllen
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-1">
          <Label htmlFor="post-auth-token" className="text-sm font-medium">
            Auth-Token {!executeRequest && "*"}
          </Label>
          <div className="relative">
            <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            <Input
              id="post-auth-token"
              value={formData.A}
              onChange={(e) => setFormData({ ...formData, A: e.target.value })}
              className="pl-10 font-mono text-sm"
              placeholder="Auth-Token aus Login (optional)"
              required={!executeRequest}
              data-testid="input-post-auth-token"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Optional - Test auch ohne Token möglich
          </p>
        </div>

        <div className="space-y-1">
          <Label htmlFor="post-name" className="text-sm font-medium">
            Name
          </Label>
          <Input
            id="post-name"
            value={formData.N}
            onChange={(e) => setFormData({ ...formData, N: e.target.value })}
            placeholder="1-64 Zeichen"
            maxLength={64}
            data-testid="input-post-name"
          />
          <p className="text-xs text-muted-foreground">Optional, max. 64 Zeichen</p>
        </div>

        <div className="space-y-1">
          <Label htmlFor="post-description" className="text-sm font-medium">
            Beschreibung
          </Label>
          <Textarea
            id="post-description"
            value={formData.D}
            onChange={(e) => setFormData({ ...formData, D: e.target.value })}
            placeholder="1-512 Zeichen"
            maxLength={512}
            rows={3}
            data-testid="input-post-description"
          />
          <p className="text-xs text-muted-foreground">Optional, max. 512 Zeichen</p>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Inhaltstyp *</Label>
          <RadioGroup value={contentType} onValueChange={(v: any) => setContentType(v)}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="text" id="type-text" data-testid="radio-type-text" />
              <Label htmlFor="type-text" className="flex items-center gap-2 cursor-pointer">
                <FileText className="h-4 w-4" />
                Text / HTML
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="link" id="type-link" data-testid="radio-type-link" />
              <Label htmlFor="type-link" className="flex items-center gap-2 cursor-pointer">
                <LinkIcon className="h-4 w-4" />
                Link / URL
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="audio" id="type-audio" data-testid="radio-type-audio" />
              <Label htmlFor="type-audio" className="flex items-center gap-2 cursor-pointer">
                <Music className="h-4 w-4" />
                Audio-Datei
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="video" id="type-video" data-testid="radio-type-video" />
              <Label htmlFor="type-video" className="flex items-center gap-2 cursor-pointer">
                <Video className="h-4 w-4" />
                Video-Datei
              </Label>
            </div>
          </RadioGroup>
        </div>

        {(contentType === "text" || contentType === "link") && (
          <div className="space-y-1">
            <Label htmlFor="post-content" className="text-sm font-medium">
              {contentType === "text" ? "Text-Inhalt" : "URL"} *
            </Label>
            <Textarea
              id="post-content"
              value={formData.C}
              onChange={(e) => setFormData({ ...formData, C: e.target.value })}
              placeholder={
                contentType === "text"
                  ? "Text, HTML-Code oder andere Inhalte"
                  : "https://example.com"
              }
              rows={5}
              required
              data-testid="input-post-content"
            />
          </div>
        )}

        {(contentType === "audio" || contentType === "video") && (
          <div className="space-y-1">
            <Label htmlFor="post-file" className="text-sm font-medium">
              {contentType === "audio" ? "Audio-Datei" : "Video-Datei"} hochladen *
            </Label>
            <div className="border-2 border-dashed rounded-md p-6 text-center">
              <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <Input
                id="post-file"
                type="file"
                onChange={handleFileChange}
                accept={contentType === "audio" ? "audio/*" : "video/*"}
                className="hidden"
                data-testid="input-post-file"
              />
              <Label
                htmlFor="post-file"
                className="cursor-pointer text-sm font-medium hover:underline"
              >
                {file ? file.name : "Datei auswählen"}
              </Label>
              {file && (
                <div className="mt-2 flex items-center justify-center gap-2">
                  <Badge variant="secondary">{(file.size / 1024 / 1024).toFixed(2)} MB</Badge>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setFile(null)}
                    data-testid="button-remove-file"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="space-y-1">
          <Label htmlFor="post-message" className="text-sm font-medium">
            Nachricht
          </Label>
          <Textarea
            id="post-message"
            value={formData.M}
            onChange={(e) => setFormData({ ...formData, M: e.target.value })}
            placeholder="Optionale Nachricht, max. 65535 Zeichen"
            rows={4}
            maxLength={65535}
            data-testid="input-post-message"
          />
        </div>

        <Collapsible>
          <CollapsibleTrigger asChild>
            <Button type="button" variant="outline" className="w-full" data-testid="button-toggle-permissions">
              Berechtigungen konfigurieren ({permissions.length})
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-4 space-y-4">
            {permissions.map((perm, index) => (
              <div key={index} className="flex gap-2 items-end">
                <div className="flex-1 space-y-1">
                  <Label className="text-sm font-medium">Typ</Label>
                  <Select
                    value={perm.type}
                    onValueChange={(value) => {
                      const newPerms = [...permissions];
                      newPerms[index].type = value;
                      setPermissions(newPerms);
                    }}
                  >
                    <SelectTrigger data-testid={`select-permission-type-${index}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(PERMISSION_TYPES).map(([key, value]) => (
                        <SelectItem key={key} value={key}>
                          {value}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1 space-y-1">
                  <Label className="text-sm font-medium">IDs (kommagetrennt)</Label>
                  <Input
                    value={perm.ids}
                    onChange={(e) => {
                      const newPerms = [...permissions];
                      newPerms[index].ids = e.target.value;
                      setPermissions(newPerms);
                    }}
                    placeholder="123,456,789"
                    data-testid={`input-permission-ids-${index}`}
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setPermissions(permissions.filter((_, i) => i !== index))}
                  data-testid={`button-remove-permission-${index}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addPermission}
              data-testid="button-add-permission"
            >
              <Plus className="h-4 w-4 mr-2" />
              Berechtigung hinzufügen
            </Button>
          </CollapsibleContent>
        </Collapsible>

        <Collapsible>
          <CollapsibleTrigger asChild>
            <Button type="button" variant="outline" className="w-full" data-testid="button-toggle-send-to">
              Benachrichtigungen senden ({sendTo.length})
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-4 space-y-4">
            {sendTo.map((send, index) => (
              <div key={index} className="flex gap-2 items-end">
                <div className="flex-1 space-y-1">
                  <Label className="text-sm font-medium">Typ</Label>
                  <Select
                    value={send.type}
                    onValueChange={(value) => {
                      const newSend = [...sendTo];
                      newSend[index].type = value;
                      setSendTo(newSend);
                    }}
                  >
                    <SelectTrigger data-testid={`select-send-type-${index}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(SEND_TYPES).map(([key, value]) => (
                        <SelectItem key={key} value={key}>
                          {value}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1 space-y-1">
                  <Label className="text-sm font-medium">
                    {send.type.startsWith("9") ? "Nachricht" : "IDs (kommagetrennt)"}
                  </Label>
                  <Input
                    value={send.value}
                    onChange={(e) => {
                      const newSend = [...sendTo];
                      newSend[index].value = e.target.value;
                      setSendTo(newSend);
                    }}
                    placeholder={send.type.startsWith("9") ? "Nachrichtentext" : "123,456,789"}
                    data-testid={`input-send-value-${index}`}
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setSendTo(sendTo.filter((_, i) => i !== index))}
                  data-testid={`button-remove-send-${index}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addSendTo}
              data-testid="button-add-send-to"
            >
              <Plus className="h-4 w-4 mr-2" />
              Benachrichtigung hinzufügen
            </Button>
          </CollapsibleContent>
        </Collapsible>

        <Collapsible>
          <CollapsibleTrigger asChild>
            <Button type="button" variant="outline" className="w-full" data-testid="button-toggle-where-to-put">
              Speicherort konfigurieren ({whereToPut.length})
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-4 space-y-4">
            {whereToPut.map((where, index) => (
              <div key={index} className="flex gap-2 items-end">
                <div className="flex-1 space-y-1">
                  <Label className="text-sm font-medium">Typ</Label>
                  <Select
                    value={where.type}
                    onValueChange={(value) => {
                      const newWhere = [...whereToPut];
                      newWhere[index].type = value;
                      setWhereToPut(newWhere);
                    }}
                  >
                    <SelectTrigger data-testid={`select-where-type-${index}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(WHERE_TO_PUT_TYPES).map(([key, value]) => (
                        <SelectItem key={key} value={key}>
                          {value}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1 space-y-1">
                  <Label className="text-sm font-medium">IDs (kommagetrennt)</Label>
                  <Input
                    value={where.ids}
                    onChange={(e) => {
                      const newWhere = [...whereToPut];
                      newWhere[index].ids = e.target.value;
                      setWhereToPut(newWhere);
                    }}
                    placeholder="123,456,789"
                    data-testid={`input-where-ids-${index}`}
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setWhereToPut(whereToPut.filter((_, i) => i !== index))}
                  data-testid={`button-remove-where-${index}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addWhereToPut}
              data-testid="button-add-where-to-put"
            >
              <Plus className="h-4 w-4 mr-2" />
              Speicherort hinzufügen
            </Button>
          </CollapsibleContent>
        </Collapsible>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Tags</Label>
          <div className="flex gap-2">
            <Input
              value={currentTag}
              onChange={(e) => setCurrentTag(e.target.value)}
              placeholder="Tag-Text oder ID"
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
              data-testid="input-tag"
            />
            <Button type="button" onClick={addTag} data-testid="button-add-tag">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {tags.map((tag, index) => (
                <Badge key={index} variant="secondary" className="gap-1" data-testid={`tag-${index}`}>
                  {tag}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-auto p-0 ml-1"
                    onClick={() => removeTag(index)}
                    data-testid={`button-remove-tag-${index}`}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            2-32 Zeichen oder numerische IDs
          </p>
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={loading}
          data-testid="button-post-content"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Post wird erstellt...
            </>
          ) : (
            "Inhalt posten"
          )}
        </Button>
      </form>
    </Card>
  );
}
