export interface User {
  id: number;
  phone: string;
  full_name: string;
  avatar: string | null;
}

export interface UpdateProfilePayload {
  full_name: string;
  avatar?: string | null;
}

export interface logoutResponse {
  detail: string;
}
