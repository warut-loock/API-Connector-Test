export interface RegistrationRequest {
  E: string;
  U: string;
  P: string;
  L?: string;
}

export interface RegistrationResponse {
  RC: number;
  M: string;
}

export interface EmailConfirmStep1Response {
  RC: number;
  K?: string;
  M: string;
}

export interface EmailConfirmStep2Request {
  U: string;
  K: string;
}

export interface EmailConfirmStep2Response {
  RC: number;
  M: string;
}

export interface LoginRequest {
  U: string;
  P: string;
  E: string;
}

export interface LoginResponse {
  C?: number;
  RC?: number;
  A?: string;
  T?: string;
  M: string;
}

export interface RefreshTokenRequest {
  T: string;
}

export interface RefreshTokenResponse {
  RC: number;
  A?: string;
  T?: string;
  M: string;
}

export interface PostContentRequest {
  A: string;
  C: string | File;
  N?: string;
  D?: string;
  M?: string;
  P?: Record<string, number[]>;
  S?: Record<string, number[] | string>;
  W?: Record<string, number[]>;
  T?: (string | number)[];
}

export interface PostContentResponse {
  RC: number;
  I?: string;
  M: string;
}

export const ERROR_CODES = {
  REGISTRATION: {
    1: "Username nicht erlaubt",
    2: "Passwort nicht erlaubt",
    3: "Zu viele Versuche, bitte warten",
    4: "Benutzername bereits vergeben",
    11: "E-Mail falsch",
    12: "E-Mail bereits vergeben",
    13: "E-Mail gesperrt",
  },
  EMAIL_CONFIRM_STEP1: {
    1: "Registrierungsschlüssel falsches Format",
    2: "Registrierungsschlüssel nicht gefunden",
    3: "Zu viele Versuche, bitte warten",
  },
  EMAIL_CONFIRM_STEP2: {
    1: "Benutzername unbekannt",
    2: "Bestätigungslink unbekannt",
    3: "Zu viele Versuche, bitte warten",
  },
  LOGIN: {
    1: "Benutzername unbekannt",
    2: "Passwort falsch",
    3: "Zu viele Versuche, bitte warten",
    4: "Benutzer gesperrt",
  },
  REFRESH_TOKEN: {
    1: "Token fehlt",
    2: "Token falsch",
    3: "Zu viele Versuche, bitte warten",
    4: "Token gesperrt",
  },
  POST_CONTENT: {
    1: "Nicht autorisiert",
    2: "Keine Berechtigung",
    3: "Zu viele Versuche, bitte warten",
    4: "Name nicht erlaubt",
    5: "Beschreibung nicht erlaubt",
    6: "Inhalt nicht erlaubt",
    7: "Inhalt zu groß",
    99: "Auth-Token abgelaufen",
  },
};

export const PERMISSION_TYPES = {
  0: "Private geheim archivieren",
  1: "Private normal archivieren",
  2: "Mit Freund teilen",
  3: "Mit Blog teilen",
  4: "Mit Gruppe teilen",
  5: "Mit Kontakt teilen",
  6: "Mit Benutzer teilen",
  99: "Öffentlich teilen",
};

export const SEND_TYPES = {
  0: "Mir selbst - Nachricht",
  1: "Mir selbst - Alarm",
  2: "Mir selbst - Benachrichtigung",
  20: "Nachricht an Freund",
  21: "Alarm an Freund",
  22: "Benachrichtigung an Freund",
  30: "Nachricht an Blog-Abonnenten",
  31: "Alarm an Blog-Abonnenten",
  32: "Benachrichtigung an Blog-Abonnenten",
  40: "Nachricht an Gruppe",
  41: "Alarm an Gruppe",
  42: "Benachrichtigung an Gruppe",
  50: "Nachricht an Kontakt",
  51: "Alarm an Kontakt",
  52: "Benachrichtigung an Kontakt",
  60: "Nachricht an Benutzer",
  61: "Alarm an Benutzer",
  62: "Benachrichtigung an Benutzer",
  90: "Einfache Benachrichtigung an Support",
  91: "Missbrauchsmeldung an Support",
  92: "Urheberrechtsanspruch an Support",
  93: "Datenschutzverletzung an Support",
};

export const WHERE_TO_PUT_TYPES = {
  0: "Private geheime Inbox",
  1: "Private Inbox",
  2: "Freund",
  3: "Blog",
  4: "Gruppe",
  9: "Öffentlich",
};

export interface ProfileSearchRequest {
  A: string;
  Q?: string;
  U?: string;
  I?: number;
}

export interface ProfileSearchResponse {
  RC: number;
  M: string;
  D?: Array<{
    I: number;
    U: string;
    N?: string;
    A?: string;
  }>;
}

export interface ProfileModifyRequest {
  A: string;
  N?: string;
  D?: string;
  A_URL?: string;
  C_URL?: string;
}

export interface ProfileModifyResponse {
  RC: number;
  M: string;
}

export interface BlogListRequest {
  A: string;
  Q?: string;
  O?: number;
  L?: number;
}

export interface BlogListResponse {
  RC: number;
  M: string;
  D?: Array<{
    I: number;
    N: string;
    D?: string;
    C?: number;
  }>;
}

export interface BlogAddRequest {
  A: string;
  N: string;
  D?: string;
  P?: number;
}

export interface BlogAddResponse {
  RC: number;
  M: string;
  I?: number;
}

export interface BlogEditRequest {
  A: string;
  I: number;
  N?: string;
  D?: string;
  P?: number;
}

export interface BlogEditResponse {
  RC: number;
  M: string;
}

export interface GroupListRequest {
  A: string;
  Q?: string;
  O?: number;
  L?: number;
}

export interface GroupListResponse {
  RC: number;
  M: string;
  D?: Array<{
    I: number;
    N: string;
    D?: string;
    M?: number;
  }>;
}

export interface GroupAddRequest {
  A: string;
  N: string;
  D?: string;
  P?: number;
}

export interface GroupAddResponse {
  RC: number;
  M: string;
  I?: number;
}

export interface GroupEditRequest {
  A: string;
  I: number;
  N?: string;
  D?: string;
  P?: number;
}

export interface GroupEditResponse {
  RC: number;
  M: string;
}

export interface FriendListRequest {
  A: string;
  O?: number;
  L?: number;
}

export interface FriendListResponse {
  RC: number;
  M: string;
  D?: Array<{
    I: number;
    U: string;
    N?: string;
    S?: string;
  }>;
}

export interface FriendAddRequest {
  A: string;
  U?: string;
  I?: number;
  M?: string;
}

export interface FriendAddResponse {
  RC: number;
  M: string;
}

export interface FriendEditRequest {
  A: string;
  I: number;
  A_TYPE?: string;
}

export interface FriendEditResponse {
  RC: number;
  M: string;
}

export interface TagListRequest {
  A: string;
  Q?: string;
}

export interface TagListResponse {
  RC: number;
  M: string;
  D?: Array<{
    I: number;
    N: string;
    C?: number;
  }>;
}

export interface TagAddRequest {
  A: string;
  N: string;
}

export interface TagAddResponse {
  RC: number;
  M: string;
  I?: number;
}

export interface TagEditRequest {
  A: string;
  I: number;
  N?: string;
}

export interface TagEditResponse {
  RC: number;
  M: string;
}

export interface PostEditRequest {
  A: string;
  I: string;
  C?: string | File;
  N?: string;
  D?: string;
  M?: string;
  P?: Record<string, number[]>;
  S?: Record<string, number[] | string>;
  W?: Record<string, number[]>;
  T?: (string | number)[];
}

export interface PostEditResponse {
  RC: number;
  M: string;
}
