import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, FileText, Eye, User, BookOpen, Users, UserPlus, Tag } from "lucide-react";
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
}

const STORAGE_KEY = "api-tester-responses";

export default function ApiTester() {
  const [responses, setResponses] = useState<Response[]>([]);
  const [authToken, setAuthToken] = useState("");
  const [refreshToken, setRefreshToken] = useState("");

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

  const addResponse = (endpoint: string, request: any, response: any) => {
    const timestamp = new Date().toLocaleString("de-DE");
    setResponses([...responses, { endpoint, request, response, timestamp }]);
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
        <Tabs defaultValue="auth" className="space-y-6">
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
