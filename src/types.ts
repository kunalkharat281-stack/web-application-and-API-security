export interface Alert {
  id: string;
  type: string;
  target: string;
  severity: 'High' | 'Medium' | 'Low';
  time: string;
  ip: string;
  details: string;
  remediation: string;
  status: 'active' | 'mitigated' | 'investigating';
  country?: string;
}

export interface AttackEvent {
  id: string;
  sourceIp: string;
  sourceCountry: string;
  sourceCoords: [number, number]; // [x, y] percentage inside map container
  targetCoords: [number, number];
  targetService: string;
  severity: 'High' | 'Medium' | 'Low';
  timestamp: string;
}

export interface APIRequestPoint {
  day: string;
  get: number;
  post: number;
  put: number;
  delete: number;
}

export interface IPThreat {
  ip: string;
  country: string;
  requests: number;
  riskScore: number;
  hostname: string;
  isBlocked: boolean;
}

export interface AuditLog {
  id: string;
  user: string;
  action: string;
  ip: string;
  time: string;
}

export interface VulnerabilityIssue {
  id: string;
  name: string;
  category: 'headers' | 'ssl' | 'cors' | 'sensitive';
  severity: 'High' | 'Medium' | 'Low';
  description: string;
  evidence: string;
  recommendation: string;
}

export interface EndpointMonitor {
  path: string;
  method: string;
  status: number;
  latency: number;
  requests: number;
  statusDistribution: {
    ok: number;
    clientErr: number;
    serverErr: number;
  };
}
