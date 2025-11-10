import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, FileText, Eye, User, BookOpen, Users, UserPlus, Tag, Loader2 } from "lucide-react";
import { RegistrationForm } from "@/components/RegistrationForm";
import { EmailConfirmation } from "@/components/EmailConfirmation";
import { LoginForm } from "@/components/LoginForm";
import { TokenRefreshForm } from "@/components/TokenRefreshForm";
import { PostContentForm } from "@/components/PostContentForm";
import { ProfileForm } from "@/components/ProfileForm";
import { BlogForm } from "@/components/BlogForm";
import { GroupForm } from "@/components/GroupForm";
import { FriendsForm } from "@/components/FriendsForm";
import { TagsForm } from "@/components/TagsForm";
import { PostEditForm } from "@/components/PostEditForm";
import { ResponseViewer } from "@/components/ResponseViewer";

interface Response {
  request: any;
  response: any;
  endpoint: string;
  timestamp: string;
  url?: string;
  method?: string;
  headers?: Record<string, string>;
  status?: number;
  statusText?: string;
  ok?: boolean;
  responseHeaders?: Record<string, string>;
  duration?: number;
  rawBody?: string;
  errorType?: 'network' | 'cors' | 'timeout' | 'parse' | 'server';
}

const STORAGE_KEY = "api-tester-responses";

export default function ApiTester() {
  const [responses, setResponses] = useState<Response[]>([]);
  const [authToken, setAuthToken] = useState("");
  const [refreshToken, setRefreshToken] = useState("");
  const [activeTab, setActiveTab] = useState("auth");
  const [currentRequest, setCurrentRequest] = useState<{
    endpoint: string;
    url: string;
    method: string;
    payload: any;
  } | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setResponses(parsed);
      }
    } catch (error) {
      console.error("Fehler beim Laden der History:", error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(responses));
    } catch (error) {
      console.error("Fehler beim Speichern der History:", error);
    }
  }, [responses]);

  const executeRequest = async <T = any,>(
    endpoint: string,
    url: string,
    method: string,
    payload?: any,
    options?: { authToken?: string; skipAuth?: boolean }
  ): Promise<T | null> => {
    const headers: Record<string, string> = {};
    
    if (payload && method !== "GET") {
      headers["Content-Type"] = "application/json";
    }
    
    if (options?.authToken && !options?.skipAuth) {
      headers["Authorization"] = `Bearer ${options.authToken}`;
    }

    setCurrentRequest({
      endpoint,
      url,
      method,
      payload: payload || null,
    });

    const startTime = performance.now();

    try {
      const fetchOptions: RequestInit = {
        method,
        headers,
      };

      if (payload && method !== "GET") {
        fetchOptions.body = JSON.stringify(payload);
      }

      const response = await fetch(url, fetchOptions);
      const duration = Math.round(performance.now() - startTime);
      
      const responseHeaders: Record<string, string> = {};
      response.headers.forEach((value, key) => {
        responseHeaders[key] = value;
      });

      const rawBody = await response.text();
      let data: T;
      let errorType: 'parse' | 'server' | undefined;

      try {
        data = JSON.parse(rawBody) as T;
      } catch {
        data = { M: "Ungültige JSON-Antwort vom Server", rawBody } as T;
        errorType = 'parse';
      }

      if (!response.ok && !errorType) {
        errorType = 'server';
      }

      const timestamp = new Date().toLocaleString("de-DE");
      setResponses(prev => [...prev, { 
        endpoint, 
        request: payload || {}, 
        response: data, 
        timestamp,
        url,
        method,
        headers,
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        responseHeaders,
        duration,
        rawBody,
        errorType,
      }]);
      setCurrentRequest(null);
      setActiveTab("responses");

      return data;
    } catch (error) {
      const duration = Math.round(performance.now() - startTime);
      const err = error as Error;
      
      // Note: Browsers cannot distinguish between CORS and other network failures programmatically
      // Both throw "TypeError: Failed to fetch", so we classify as 'network' and mention CORS as possible cause
      let errorType: 'network' | 'cors' | 'timeout' = 'network';
      let errorMessage = "Netzwerkfehler: " + err.message;

      if (err.name === 'AbortError' || err.message.toLowerCase().includes('aborted')) {
        errorType = 'timeout';
        errorMessage = "Timeout: Anfrage abgebrochen. Der Server antwortet nicht innerhalb der Zeit.";
      } else if (err.name === 'TypeError' && err.message.includes('Failed to fetch')) {
        errorType = 'network';
        errorMessage = "Netzwerkfehler: Server nicht erreichbar. Mögliche Ursachen:\n• Server ist offline\n• CORS nicht konfiguriert (Cross-Origin Requests blockiert)\n• Netzwerkverbindung unterbrochen\n• Firewall blockiert die Anfrage";
      } else if (err.name === 'TypeError') {
        errorType = 'network';
        errorMessage = "Netzwerkfehler: " + err.message;
      }

      const errorResponse = { M: errorMessage };
      const timestamp = new Date().toLocaleString("de-DE");
      setResponses(prev => [...prev, { 
        endpoint, 
        request: payload || {}, 
        response: errorResponse, 
        timestamp,
        url,
        method,
        headers,
        duration,
        errorType,
      }]);
      setCurrentRequest(null);
      setActiveTab("responses");

      return null;
    }
  };

  const addResponse = (endpoint: string, request: any, response: any) => {
    const timestamp = new Date().toLocaleString("de-DE");
    setResponses(prev => [...prev, { endpoint, request, response, timestamp }]);
  };

  const clearResponses = () => {
    if (confirm("Möchten Sie wirklich alle gespeicherten Antworten löschen?")) {
      setResponses([]);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const handleTokensReceived = (auth: string, refresh: string) => {
    setAuthToken(auth);
    setRefreshToken(refresh);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-6">
          <h1 className="text-2xl font-semibold">REST API Tester</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Testen Sie alle Endpoints der API: https://appdev1.mkdev.eu/rapi.v1
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-8">
        {currentRequest && (
          <Card className="p-4 mb-6 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
            <div className="flex items-start gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600 mt-0.5" />
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono">{currentRequest.method}</Badge>
                  <span className="text-sm font-semibold">{currentRequest.endpoint}</span>
                </div>
                <div className="text-xs font-mono text-muted-foreground break-all">
                  {currentRequest.url}
                </div>
                <div className="text-xs bg-muted/50 rounded p-2 font-mono">
                  <pre>{JSON.stringify(currentRequest.payload, null, 2)}</pre>
                </div>
              </div>
            </div>
          </Card>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8 gap-1" data-testid="tabs-navigation">
            <TabsTrigger value="auth" className="flex items-center gap-2" data-testid="tab-main-auth">
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">Auth</span>
            </TabsTrigger>
            <TabsTrigger value="post" className="flex items-center gap-2" data-testid="tab-main-post">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Post</span>
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2" data-testid="tab-main-profile">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Profil</span>
            </TabsTrigger>
            <TabsTrigger value="blog" className="flex items-center gap-2" data-testid="tab-main-blog">
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Blog</span>
            </TabsTrigger>
            <TabsTrigger value="group" className="flex items-center gap-2" data-testid="tab-main-group">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Gruppe</span>
            </TabsTrigger>
            <TabsTrigger value="friends" className="flex items-center gap-2" data-testid="tab-main-friends">
              <UserPlus className="h-4 w-4" />
              <span className="hidden sm:inline">Freunde</span>
            </TabsTrigger>
            <TabsTrigger value="tags" className="flex items-center gap-2" data-testid="tab-main-tags">
              <Tag className="h-4 w-4" />
              <span className="hidden sm:inline">Tags</span>
            </TabsTrigger>
            <TabsTrigger value="responses" className="flex items-center gap-2" data-testid="tab-main-responses">
              <Eye className="h-4 w-4" />
              <span className="hidden sm:inline">({responses.length})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="auth" className="space-y-6">
            <RegistrationForm
              onResponse={(response, request) =>
                addResponse("/R", request, response)
              }
            />

            <EmailConfirmation
              onResponse={(response, request, step) =>
                addResponse(step === 1 ? "/CM-GET" : "/CM-POST", request, response)
              }
            />

            <LoginForm
              onResponse={(response, request) =>
                addResponse("/L", request, response)
              }
              onTokensReceived={handleTokensReceived}
              executeRequest={executeRequest}
            />

            <TokenRefreshForm
              onResponse={(response, request) =>
                addResponse("/RT", request, response)
              }
              initialRefreshToken={refreshToken}
              onTokensReceived={handleTokensReceived}
            />
          </TabsContent>

          <TabsContent value="post" className="space-y-6">
            <PostContentForm
              onResponse={(response, request) =>
                addResponse("/PC", request, response)
              }
              authToken={authToken}
              executeRequest={executeRequest}
            />
            
            <PostEditForm
              onResponse={(response, request) =>
                addResponse("/PE", request, response)
              }
              authToken={authToken}
            />
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <ProfileForm
              onResponse={(response, request, endpoint) =>
                addResponse(endpoint, request, response)
              }
              authToken={authToken}
            />
          </TabsContent>

          <TabsContent value="blog" className="space-y-6">
            <BlogForm
              onResponse={(response, request, endpoint) =>
                addResponse(endpoint, request, response)
              }
              authToken={authToken}
            />
          </TabsContent>

          <TabsContent value="group" className="space-y-6">
            <GroupForm
              onResponse={(response, request, endpoint) =>
                addResponse(endpoint, request, response)
              }
              authToken={authToken}
            />
          </TabsContent>

          <TabsContent value="friends" className="space-y-6">
            <FriendsForm
              onResponse={(response, request, endpoint) =>
                addResponse(endpoint, request, response)
              }
              authToken={authToken}
            />
          </TabsContent>

          <TabsContent value="tags" className="space-y-6">
            <TagsForm
              onResponse={(response, request, endpoint) =>
                addResponse(endpoint, request, response)
              }
              authToken={authToken}
            />
          </TabsContent>

          <TabsContent value="responses">
            <ResponseViewer responses={responses} onClear={clearResponses} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
