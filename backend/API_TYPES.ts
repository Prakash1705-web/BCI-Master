/**
 * WebAuthn API Response Types
 * TypeScript interfaces for API responses and requests
 */

// ==================== AUTHENTICATION ====================

interface RegistrationOptionsRequest {
  email: string;
  name: string;
}

interface RegistrationOptionsResponse {
  success: boolean;
  message: string;
  data: {
    options: {
      challenge: string;
      rp: {
        name: string;
        id: string;
      };
      user: {
        id: string;
        name: string;
        displayName: string;
      };
      pubKeyCredParams: Array<{
        alg: number;
        type: string;
      }>;
      timeout: number;
      attestation: string;
      authenticatorSelection: {
        authenticatorAttachment: string;
        residentKey: string;
        userVerification: string;
      };
      extensions: {
        credProps: boolean;
      };
      hints: string[];
    };
    userID: string;
  };
}

interface RegistrationVerifyRequest {
  userID: string;
  deviceName?: string;
  registrationResponse: {
    id: string;
    rawId: string;
    response: {
      clientDataJSON: string;
      attestationObject: string;
    };
    type: string;
    transports?: string[];
  };
}

interface LoginOptionsRequest {
  email: string;
}

interface LoginOptionsResponse {
  success: boolean;
  message: string;
  data: {
    options: {
      challenge: string;
      timeout: number;
      rpId: string;
      allowCredentials: Array<{
        id: string;
        type: string;
        transports?: string[];
      }>;
      userVerification: string;
    };
    clientIP: string;
  };
}

interface LoginVerifyRequest {
  email: string;
  authenticationResponse: {
    id: string;
    rawId: string;
    response: {
      clientDataJSON: string;
      authenticatorData: string;
      signature: string;
      userHandle: string | null;
    };
    type: string;
    transports?: string[];
  };
}

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'manager';
  isEmailVerified: boolean;
  devicesCount: number;
  allowedIPsCount: number;
  lastLoginIP: string | null;
  lastLoginAt: string | null;
  requireOnsiteAccess: boolean;
}

interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
    clientIP?: string;
  };
}

// ==================== USER MANAGEMENT ====================

interface AddIPRequest {
  ip: string;
  label?: string;
}

interface AllowedIP {
  ip: string;
  label: string;
  addedAt: string;
}

interface Device {
  id: string;
  deviceName: string;
  registeredAt: string;
  lastUsed: string | null;
  transports: string[];
  isBackupEligible?: boolean;
  isBackupAuthenticated?: boolean;
}

interface UserProfileResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    devices: Device[];
    allowedIPs: AllowedIP[];
  };
}

// ==================== ERROR RESPONSES ====================

interface ErrorResponse {
  success: false;
  error: {
    message: string;
    code: string;
    statusCode: number;
    timestamp: string;
  };
}

interface ValidationError {
  field: string;
  message: string;
}

// ==================== NETWORK SECURITY ====================

interface IPValidationContext {
  clientIP: string;
  userAllowedIPs: string[];
  requiresOnsiteAccess: boolean;
  officeIPStart: string;
  officeIPEnd: string;
}

interface LoginSecurityCheck {
  ipWhitelistValid: boolean;
  onsiteAccessValid: boolean;
  accountLocked: boolean;
  failedAttempts: number;
}

// ==================== JWT PAYLOAD ====================

interface JWTPayload {
  userID: string;
  email: string;
  role: 'admin' | 'user' | 'manager';
  iat: number;
  exp?: number;
}

// ==================== DATABASE MODELS ====================

interface UserDocument {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'manager';
  devices: Array<{
    id: string;
    credentialID: Buffer;
    credentialPublicKey: Buffer;
    counter: number;
    transports: string[];
    deviceName: string;
    registeredAt: Date;
    lastUsed?: Date;
    isBackupEligible?: boolean;
    isBackupAuthenticated?: boolean;
  }>;
  allowedIPs: Array<{
    ip: string;
    label: string;
    addedAt: Date;
  }>;
  lastLoginIP?: string;
  lastLoginAt?: Date;
  loginAttempts: number;
  lockoutUntil?: Date;
  requireOnsiteAccess: boolean;
  twoFactorEnabled: boolean;
  isActive: boolean;
  isEmailVerified: boolean;
  webauthnIDBytes?: Buffer;
  createdAt: Date;
  updatedAt: Date;
}

// ==================== METHODS ====================

interface UserMethods {
  getPublicProfile(): User;
  isLocked(): boolean;
  recordFailedLogin(): Promise<UserDocument>;
  recordSuccessfulLogin(ip: string): Promise<UserDocument>;
  addAllowedIP(ip: string, label: string): Promise<UserDocument>;
  removeAllowedIP(ip: string): Promise<UserDocument>;
  isIPWhitelisted(ip: string): boolean;
  registerDevice(
    credentialID: Buffer,
    credentialPublicKey: Buffer,
    transports: string[],
    deviceName: string
  ): Promise<UserDocument>;
  getDevice(credentialID: Buffer): Device | undefined;
}

export {
  // Requests
  RegistrationOptionsRequest,
  RegistrationVerifyRequest,
  LoginOptionsRequest,
  LoginVerifyRequest,
  AddIPRequest,
  // Responses
  RegistrationOptionsResponse,
  LoginOptionsResponse,
  AuthResponse,
  UserProfileResponse,
  ErrorResponse,
  // Models
  User,
  UserDocument,
  Device,
  AllowedIP,
  // Security
  IPValidationContext,
  LoginSecurityCheck,
  JWTPayload,
};
