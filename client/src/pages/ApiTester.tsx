import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, FileText, Eye } from "lucide-react";
import { RegistrationForm } from "@/components/RegistrationForm";
import { EmailConfirmation } from "@/components/EmailConfirmation";
import { LoginForm } from "@/components/LoginForm";
import { TokenRefreshForm } from "@/components/TokenRefreshForm";
import { PostContentForm } from "@/components/PostContentForm";
import { ResponseViewer } from "@/components/ResponseViewer";

interface Response {
  request: any;
  response: any;
  endpoint: string;
  timestamp: string;
}

export default function ApiTester() {
  const [responses, setResponses] = useState<Response[]>([]);
  const [authToken, setAuthToken] = useState("");
  const [refreshToken, setRefreshToken] = useState("");

  const addResponse = (endpoint: string, request: any, response: any) => {
    const timestamp = new Date().toLocaleString("de-DE");
    setResponses([...responses, { endpoint, request, response, timestamp }]);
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
          <TabsList className="grid w-full grid-cols-3" data-testid="tabs-navigation">
            <TabsTrigger value="auth" className="flex items-center gap-2" data-testid="tab-auth">
              <Shield className="h-4 w-4" />
              Authentifizierung
            </TabsTrigger>
            <TabsTrigger value="post" className="flex items-center gap-2" data-testid="tab-post">
              <FileText className="h-4 w-4" />
              Inhalt posten
            </TabsTrigger>
            <TabsTrigger value="responses" className="flex items-center gap-2" data-testid="tab-responses">
              <Eye className="h-4 w-4" />
              Antworten ({responses.length})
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
          </TabsContent>

          <TabsContent value="responses">
            <ResponseViewer responses={responses} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
