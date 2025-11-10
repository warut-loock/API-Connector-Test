import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Key, Upload, X, Plus, FileText, Link as LinkIcon, Music, Video, Edit } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { PostEditRequest, PostEditResponse } from "@shared/api-types";
import { PERMISSION_TYPES, SEND_TYPES, WHERE_TO_PUT_TYPES } from "@shared/api-types";

interface Props {
  onResponse: (response: PostEditResponse, request: PostEditRequest) => void;
  authToken?: string;
}

export function PostEditForm({ onResponse, authToken }: Props) {
  const [loading, setLoading] = useState(false);
  const [contentType, setContentType] = useState<"text" | "link" | "audio" | "video">("text");
  const [file, setFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    A: authToken || "",
    I: "",
    N: "",
    D: "",
    M: "",
    C: "",
  });
  
  const [tags, setTags] = useState<(string | number)[]>([]);
  const [currentTag, setCurrentTag] = useState("");
  
  const [permissions, setPermissions] = useState<Record<string, number[]>>({});
  const [currentPermType, setCurrentPermType] = useState("0");
  const [currentPermIds, setCurrentPermIds] = useState("");
  
  const [sendTo, setSendTo] = useState<Record<string, number[] | string>>({});
  const [currentSendType, setCurrentSendType] = useState("0");
  const [currentSendValue, setCurrentSendValue] = useState("");
  
  const [whereToPut, setWhereToPut] = useState<Record<string, number[]>>({});
  const [currentWhereType, setCurrentWhereType] = useState("0");
  const [currentWhereIds, setCurrentWhereIds] = useState("");

  useEffect(() => {
    if (authToken) {
      setFormData((prev) => ({ ...prev, A: authToken }));
    }
  }, [authToken]);

  const addTag = () => {
    if (!currentTag.trim()) return;
    
    const tagValue = isNaN(Number(currentTag)) ? currentTag : Number(currentTag);
    setTags([...tags, tagValue]);
    setCurrentTag("");
  };

  const removeTag = (index: number) => {
    setTags(tags.filter((_, i) => i !== index));
  };

  const addPermission = () => {
    if (!currentPermIds.trim()) return;
    
    const ids = currentPermIds.split(",").map(id => parseInt(id.trim())).filter(id => !isNaN(id));
    if (ids.length === 0) return;
    
    setPermissions({
      ...permissions,
      [currentPermType]: ids,
    });
    setCurrentPermIds("");
  };

  const removePermission = (type: string) => {
    const newPerms = { ...permissions };
    delete newPerms[type];
    setPermissions(newPerms);
  };

  const addSendTo = () => {
    if (!currentSendValue.trim()) return;
    
    const value = currentSendValue.includes(",")
      ? currentSendValue.split(",").map(id => parseInt(id.trim())).filter(id => !isNaN(id))
      : currentSendValue;
    
    setSendTo({
      ...sendTo,
      [currentSendType]: value,
    });
    setCurrentSendValue("");
  };

  const removeSendTo = (type: string) => {
    const newSend = { ...sendTo };
    delete newSend[type];
    setSendTo(newSend);
  };

  const addWhereToPut = () => {
    if (!currentWhereIds.trim()) return;
    
    const ids = currentWhereIds.split(",").map(id => parseInt(id.trim())).filter(id => !isNaN(id));
    if (ids.length === 0) return;
    
    setWhereToPut({
      ...whereToPut,
      [currentWhereType]: ids,
    });
    setCurrentWhereIds("");
  };

  const removeWhereToPut = (type: string) => {
    const newWhere = { ...whereToPut };
    delete newWhere[type];
    setWhereToPut(newWhere);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload: any = {
        A: formData.A,
        I: formData.I,
      };

      if (contentType === "text" || contentType === "link") {
        if (formData.C) payload.C = formData.C;
      } else if (file) {
        const formDataObj = new FormData();
        formDataObj.append("A", formData.A);
        formDataObj.append("I", formData.I);
        formDataObj.append("file", file);
        if (formData.N) formDataObj.append("N", formData.N);
        if (formData.D) formDataObj.append("D", formData.D);
        if (formData.M) formDataObj.append("M", formData.M);
        if (tags.length > 0) formDataObj.append("T", JSON.stringify(tags));
        if (Object.keys(permissions).length > 0) formDataObj.append("P", JSON.stringify(permissions));
        if (Object.keys(sendTo).length > 0) formDataObj.append("S", JSON.stringify(sendTo));
        if (Object.keys(whereToPut).length > 0) formDataObj.append("W", JSON.stringify(whereToPut));

        const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/PE", {
          method: "POST",
          body: formDataObj,
        });

        const data: PostEditResponse = await response.json();
        onResponse(data, payload);
        setLoading(false);
        return;
      }

      if (formData.N) payload.N = formData.N;
      if (formData.D) payload.D = formData.D;
      if (formData.M) payload.M = formData.M;
      if (tags.length > 0) payload.T = tags;
      if (Object.keys(permissions).length > 0) payload.P = permissions;
      if (Object.keys(sendTo).length > 0) payload.S = sendTo;
      if (Object.keys(whereToPut).length > 0) payload.W = whereToPut;

      const response = await fetch("https://appdev1.mkdev.eu/rapi.v1/PE", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: PostEditResponse = await response.json();
      onResponse(data, payload);
    } catch (error) {
      onResponse(
        { RC: -1, M: "Netzwerkfehler: " + (error as Error).message },
        formData as any
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
        <Edit className="h-5 w-5" />
        Inhalt bearbeiten (/PE)
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="pe-auth" className="text-sm font-medium">
              Auth-Token (A) *
            </Label>
            <div className="relative">
              <Key className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
              <Input
                id="pe-auth"
                value={formData.A}
                onChange={(e) => setFormData({ ...formData, A: e.target.value })}
                className="pl-10 font-mono text-sm"
                placeholder="Auth-Token aus Login"
                required
                data-testid="input-pe-auth"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="pe-id" className="text-sm font-medium">
              Inhalts-ID (I) *
            </Label>
            <Input
              id="pe-id"
              value={formData.I}
              onChange={(e) => setFormData({ ...formData, I: e.target.value })}
              placeholder="ID des zu bearbeitenden Inhalts"
              required
              data-testid="input-pe-id"
            />
            <p className="text-xs text-muted-foreground">Die ID des Inhalts, der bearbeitet werden soll</p>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Inhaltstyp</Label>
            <RadioGroup value={contentType} onValueChange={(value: any) => setContentType(value)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="text" id="pe-type-text" data-testid="radio-pe-type-text" />
                <Label htmlFor="pe-type-text" className="flex items-center gap-2 font-normal cursor-pointer">
                  <FileText className="h-4 w-4" />
                  Text/HTML
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="link" id="pe-type-link" data-testid="radio-pe-type-link" />
                <Label htmlFor="pe-type-link" className="flex items-center gap-2 font-normal cursor-pointer">
                  <LinkIcon className="h-4 w-4" />
                  Link/URL
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="audio" id="pe-type-audio" data-testid="radio-pe-type-audio" />
                <Label htmlFor="pe-type-audio" className="flex items-center gap-2 font-normal cursor-pointer">
                  <Music className="h-4 w-4" />
                  Audio-Datei
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="video" id="pe-type-video" data-testid="radio-pe-type-video" />
                <Label htmlFor="pe-type-video" className="flex items-center gap-2 font-normal cursor-pointer">
                  <Video className="h-4 w-4" />
                  Video-Datei
                </Label>
              </div>
            </RadioGroup>
          </div>

          {(contentType === "text" || contentType === "link") && (
            <div className="space-y-1">
              <Label htmlFor="pe-content" className="text-sm font-medium">
                Inhalt (C)
              </Label>
              <Textarea
                id="pe-content"
                value={formData.C}
                onChange={(e) => setFormData({ ...formData, C: e.target.value })}
                placeholder={contentType === "text" ? "Text oder HTML..." : "https://example.com"}
                rows={4}
                data-testid="input-pe-content"
              />
            </div>
          )}

          {(contentType === "audio" || contentType === "video") && (
            <div className="space-y-1">
              <Label htmlFor="pe-file" className="text-sm font-medium">
                {contentType === "audio" ? "Audio-Datei" : "Video-Datei"}
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="pe-file"
                  type="file"
                  accept={contentType === "audio" ? "audio/*" : "video/*"}
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  data-testid="input-pe-file"
                />
                {file && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setFile(null)}
                    data-testid="button-pe-clear-file"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              {file && (
                <p className="text-xs text-muted-foreground">Ausgewählt: {file.name}</p>
              )}
            </div>
          )}

          <div className="space-y-1">
            <Label htmlFor="pe-name" className="text-sm font-medium">
              Name (N)
            </Label>
            <Input
              id="pe-name"
              value={formData.N}
              onChange={(e) => setFormData({ ...formData, N: e.target.value })}
              placeholder="max. 64 Zeichen"
              maxLength={64}
              data-testid="input-pe-name"
            />
            <p className="text-xs text-muted-foreground">Optional, max. 64 Zeichen</p>
          </div>

          <div className="space-y-1">
            <Label htmlFor="pe-description" className="text-sm font-medium">
              Beschreibung (D)
            </Label>
            <Textarea
              id="pe-description"
              value={formData.D}
              onChange={(e) => setFormData({ ...formData, D: e.target.value })}
              placeholder="max. 512 Zeichen"
              maxLength={512}
              rows={2}
              data-testid="input-pe-description"
            />
            <p className="text-xs text-muted-foreground">Optional, max. 512 Zeichen</p>
          </div>

          <div className="space-y-1">
            <Label htmlFor="pe-message" className="text-sm font-medium">
              Nachricht (M)
            </Label>
            <Textarea
              id="pe-message"
              value={formData.M}
              onChange={(e) => setFormData({ ...formData, M: e.target.value })}
              placeholder="max. 65535 Zeichen"
              maxLength={65535}
              rows={3}
              data-testid="input-pe-message"
            />
            <p className="text-xs text-muted-foreground">Optional, max. 65535 Zeichen</p>
          </div>
        </div>

        <Collapsible>
          <CollapsibleTrigger asChild>
            <Button type="button" variant="outline" className="w-full" data-testid="button-pe-toggle-advanced">
              Erweiterte Optionen (Tags, Berechtigungen, Versand, Platzierung)
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-6 mt-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Tags (T)</Label>
              <div className="flex gap-2">
                <Input
                  value={currentTag}
                  onChange={(e) => setCurrentTag(e.target.value)}
                  placeholder="Tag-Text oder ID"
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                  data-testid="input-pe-tag"
                />
                <Button type="button" onClick={addTag} size="icon" data-testid="button-pe-add-tag">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {tags.map((tag, i) => (
                    <Badge key={i} variant="secondary" className="gap-1" data-testid={`badge-pe-tag-${i}`}>
                      {tag}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeTag(i)}
                        data-testid={`button-pe-remove-tag-${i}`}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Berechtigungen (P)</Label>
              <div className="grid grid-cols-[1fr_2fr_auto] gap-2">
                <Select value={currentPermType} onValueChange={setCurrentPermType}>
                  <SelectTrigger data-testid="select-pe-perm-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PERMISSION_TYPES).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {key}: {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  value={currentPermIds}
                  onChange={(e) => setCurrentPermIds(e.target.value)}
                  placeholder="IDs (z.B. 1,2,3)"
                  data-testid="input-pe-perm-ids"
                />
                <Button type="button" onClick={addPermission} size="icon" data-testid="button-pe-add-perm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {Object.entries(permissions).map(([type, ids]) => (
                <div key={type} className="flex items-center justify-between p-2 bg-muted rounded" data-testid={`perm-pe-${type}`}>
                  <span className="text-sm">
                    {type}: {PERMISSION_TYPES[Number(type) as keyof typeof PERMISSION_TYPES]} → [{ids.join(", ")}]
                  </span>
                  <X
                    className="h-4 w-4 cursor-pointer"
                    onClick={() => removePermission(type)}
                    data-testid={`button-pe-remove-perm-${type}`}
                  />
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Benachrichtigungen senden (S)</Label>
              <div className="grid grid-cols-[1fr_2fr_auto] gap-2">
                <Select value={currentSendType} onValueChange={setCurrentSendType}>
                  <SelectTrigger data-testid="select-pe-send-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(SEND_TYPES).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {key}: {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  value={currentSendValue}
                  onChange={(e) => setCurrentSendValue(e.target.value)}
                  placeholder="IDs oder Text"
                  data-testid="input-pe-send-value"
                />
                <Button type="button" onClick={addSendTo} size="icon" data-testid="button-pe-add-send">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {Object.entries(sendTo).map(([type, value]) => (
                <div key={type} className="flex items-center justify-between p-2 bg-muted rounded" data-testid={`send-pe-${type}`}>
                  <span className="text-sm">
                    {type}: {SEND_TYPES[Number(type) as keyof typeof SEND_TYPES]} → {Array.isArray(value) ? `[${value.join(", ")}]` : value}
                  </span>
                  <X
                    className="h-4 w-4 cursor-pointer"
                    onClick={() => removeSendTo(type)}
                    data-testid={`button-pe-remove-send-${type}`}
                  />
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Wo platzieren (W)</Label>
              <div className="grid grid-cols-[1fr_2fr_auto] gap-2">
                <Select value={currentWhereType} onValueChange={setCurrentWhereType}>
                  <SelectTrigger data-testid="select-pe-where-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(WHERE_TO_PUT_TYPES).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {key}: {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  value={currentWhereIds}
                  onChange={(e) => setCurrentWhereIds(e.target.value)}
                  placeholder="IDs (z.B. 1,2,3)"
                  data-testid="input-pe-where-ids"
                />
                <Button type="button" onClick={addWhereToPut} size="icon" data-testid="button-pe-add-where">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {Object.entries(whereToPut).map(([type, ids]) => (
                <div key={type} className="flex items-center justify-between p-2 bg-muted rounded" data-testid={`where-pe-${type}`}>
                  <span className="text-sm">
                    {type}: {WHERE_TO_PUT_TYPES[Number(type) as keyof typeof WHERE_TO_PUT_TYPES]} → [{ids.join(", ")}]
                  </span>
                  <X
                    className="h-4 w-4 cursor-pointer"
                    onClick={() => removeWhereToPut(type)}
                    data-testid={`button-pe-remove-where-${type}`}
                  />
                </div>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>

        <Button
          type="submit"
          className="w-full"
          disabled={loading}
          data-testid="button-pe-submit"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Aktualisieren...
            </>
          ) : (
            <>
              <Edit className="mr-2 h-4 w-4" />
              Inhalt aktualisieren
            </>
          )}
        </Button>
      </form>
    </Card>
  );
}
