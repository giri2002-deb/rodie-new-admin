import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Code, Key, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface ApiEndpoint {
  id: string;
  method: string;
  path: string;
  summary: string;
  description: string;
  tag: string;
  roles: string[];
  requestBody: string;
  responseBody: string;
}

const API_ENDPOINTS: ApiEndpoint[] = [
  { id: 'auth-login', method: 'POST', path: '/api/auth/login', summary: 'Log in a user', description: 'Authenticates a user with email and password, returning their profile and a JWT access token.', tag: 'Authentication', roles: ['ANY'], requestBody: '{\n  "emailOrMobile": "string",\n  "password": "string"\n}', responseBody: '{\n  "token": "string",\n  "email": "string",\n  "roles": ["string"],\n  "displayName": "string",\n  "user_id": 0\n}' },
  { id: 'auth-signup', method: 'POST', path: '/api/auth/signup', summary: 'Register a new user', description: 'Registers a new user and returns their profile and JWT access token directly.', tag: 'Authentication', roles: ['ANY'], requestBody: '{\n  "name": "string",\n  "email": "string",\n  "phone": "string",\n  "password": "string",\n  "roleId": 1\n}', responseBody: '{\n  "token": "string",\n  "message": "string",\n  "user_id": 0\n}' },
  { id: 'users-me-roles-traveler', method: 'POST', path: '/api/users/me/roles/traveler', summary: 'Register as TRAVELER', description: 'Assigns the TRAVELER role to the current authenticated user.', tag: 'User Profile', roles: ['SENDER', 'TRAVELER'], requestBody: 'None', responseBody: '{\n  "id": 0,\n  "username": "string",\n  "roles": ["string"]\n}' },
  { id: 'travelers-profile-create', method: 'POST', path: '/api/travelers/profile', summary: 'Create Traveler Profile', description: 'Creates a profile for the traveler. Required Role: TRAVELER.', tag: 'Traveler Service', roles: ['TRAVELER'], requestBody: '{\n  "providerType": "INDIVIDUAL | AGENCY",\n  "transportMode": "BIKE | CAR | TRAIN",\n  "vehicleNumber": "string",\n  "currentRegionId": "string",\n  "isAvailable": true\n}', responseBody: '{\n  "id": 0,\n  "providerType": "string",\n  "transportMode": "string",\n  "currentRegion": { "id": "string", "name": "string" }\n}' },
  { id: 'parcels-create', method: 'POST', path: '/api/parcels', summary: 'Create Parcel Order', description: 'Creates a new parcel delivery order. Required Role: SENDER.', tag: 'Sender Service', roles: ['SENDER'], requestBody: '{\n  "receiverName": "string",\n  "receiverPhone": "string",\n  "receiverAddress": "string",\n  "pickupLocation": "string",\n  "destinationLocation": "string",\n  "sourceRegionId": "string",\n  "destinationRegionId": "string",\n  "weight": 0.0\n}', responseBody: '{\n  "id": 0,\n  "orderNumber": "string",\n  "price": 0.0,\n  "status": "CREATED"\n}' },
  { id: 'payments-create', method: 'POST', path: '/api/payments/{parcelId}', summary: 'Create Payment Transaction', description: 'Creates a payment transaction record for a specific parcel order.', tag: 'Payment Service', roles: ['SENDER'], requestBody: '{\n  "paymentMethod": "string",\n  "amount": 0.0,\n  "transactionReference": "string"\n}', responseBody: '{\n  "id": 0,\n  "amount": 0.0,\n  "paymentStatus": "PAID",\n  "transactionReference": "string"\n}' },
  { id: 'travelers-accept', method: 'POST', path: '/api/travelers/parcels/{id}/accept', summary: 'Accept Parcel for Delivery', description: 'Accepts a parcel order, assigning it to the traveler. Required Role: TRAVELER.', tag: 'Traveler Service', roles: ['TRAVELER'], requestBody: 'None', responseBody: '{\n  "id": 0,\n  "assignedAt": "string",\n  "isActive": true\n}' },
  { id: 'parcels-verify', method: 'POST', path: '/api/parcels/{id}/verify-traveler', summary: 'Verify Traveler Assignment', description: 'Verifies the profile of the traveler assigned to the parcel. Required Role: SENDER.', tag: 'Sender Service', roles: ['SENDER'], requestBody: 'None', responseBody: '{\n  "id": 0,\n  "status": "MATCHED | VERIFIED"\n}' },
  { id: 'admin-users-list', method: 'GET', path: '/api/admin/users', summary: 'Get All Users', description: 'Retrieves a list of all users in the system. Required Role: ADMIN.', tag: 'Admin Console', roles: ['ADMIN'], requestBody: 'None', responseBody: '[\n  {\n    "id": 0,\n    "username": "string",\n    "email": "string",\n    "isActive": true\n  }\n]' },
  { id: 'admin-user-status', method: 'PUT', path: '/api/admin/users/{id}/status', summary: 'Activate/Deactivate User', description: 'Activates or deactivates a user account. Required Role: ADMIN.', tag: 'Admin Console', roles: ['ADMIN'], requestBody: '{\n  "isActive": true\n}', responseBody: '{\n  "id": 0,\n  "username": "string",\n  "isActive": true\n}' }
];

const TAGS = ['ALL', 'Authentication', 'User Profile', 'Sender Service', 'Traveler Service', 'Payment Service', 'Admin Console'];

const getMethodColor = (method: string) => {
  switch (method) {
    case 'GET': return 'var(--color-success)';
    case 'POST': return 'var(--color-primary)';
    case 'PUT': return 'var(--color-warning)';
    case 'DELETE': return 'var(--color-error)';
    default: return 'var(--color-text)';
  }
};

export default function AdminApiList() {
  const navigate = useNavigate();
  const { currentRole } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredEndpoints = API_ENDPOINTS.filter(ep => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || ep.path.toLowerCase().includes(q) || ep.summary.toLowerCase().includes(q) || ep.description.toLowerCase().includes(q);
    const matchesTag = activeTag === 'ALL' || ep.tag === activeTag;
    return matchesSearch && matchesTag;
  });

  return (
    <div className="admin-api-list-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '24px' }}>
        <button className="back-btn-text" onClick={() => navigate('/admin')}>
          <ArrowLeft size={18} /> Back to Dashboard
        </button>
        <h2 className="page-title">System REST API Reference</h2>
        <p className="text-muted">Interactive catalog of backend controllers, HTTP paths, and access rules.</p>
      </div>

      <div className="search-filter-container card" style={{ marginBottom: '24px', padding: '16px' }}>
        <div className="input-with-icon" style={{ marginBottom: '16px', position: 'relative' }}>
          <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-secondary)' }} size={18} />
          <input type="text" className="form-control" style={{ paddingLeft: '42px' }} placeholder="Search API paths, descriptions..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {TAGS.map(t => (
            <button key={t} className={`btn btn-sm ${activeTag === t ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '6px 14px', borderRadius: '20px' }} onClick={() => setActiveTag(t)}>{t}</button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {filteredEndpoints.length === 0 ? (
          <div className="card text-center" style={{ padding: '40px' }}>
            <BookOpen size={48} className="text-muted" style={{ margin: '0 auto 16px' }} />
            <h3>No endpoints matched your search</h3>
            <p className="text-muted">Try using a different tag or query term.</p>
          </div>
        ) : (
          filteredEndpoints.map(ep => {
            const isExpanded = expandedId === ep.id;
            const color = getMethodColor(ep.method);
            return (
              <div key={ep.id} className="card" style={{ padding: '16px', borderLeft: `4px solid ${color}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setExpandedId(isExpanded ? null : ep.id)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{ backgroundColor: `${color}15`, color, fontWeight: '800', padding: '4px 10px', borderRadius: '4px', fontSize: '11px', minWidth: '60px', textAlign: 'center' }}>
                      {ep.method}
                    </span>
                    <code style={{ fontSize: '14px', fontWeight: '700', color: 'var(--color-text)' }}>{ep.path}</code>
                    <span className="badge" style={{ fontSize: '10px' }}>{ep.tag}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {ep.roles.map(r => (
                        <span key={r} className="badge" style={{ fontSize: '9px', backgroundColor: r === 'ADMIN' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(24, 191, 203, 0.1)', color: r === 'ADMIN' ? 'var(--color-error)' : 'var(--color-primary)' }}>
                          <Key size={8} style={{ marginRight: '3px', display: 'inline' }} />{r}
                        </span>
                      ))}
                    </div>
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </div>
                </div>

                <div style={{ marginTop: '8px' }}>
                  <h4 className="font-semibold" style={{ fontSize: '13.5px', margin: 0 }}>{ep.summary}</h4>
                  <p className="text-muted" style={{ fontSize: '12.5px', marginTop: '4px', margin: 0 }}>{ep.description}</p>
                </div>

                {isExpanded && (
                  <div style={{ marginTop: '16px', borderTop: '1px solid var(--color-border)', paddingTop: '16px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      {[['Request Payload', ep.requestBody], ['Response Payload', ep.responseBody]].map(([label, body]) => (
                        <div key={label}>
                          <span className="text-muted" style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
                            <Code size={12} style={{ display: 'inline', marginRight: '4px' }} />{label}
                          </span>
                          <pre style={{ background: 'var(--color-bg)', padding: '12px', borderRadius: '6px', fontSize: '11px', overflowX: 'auto', color: 'var(--color-text)', border: '1px solid var(--color-border)', fontFamily: 'monospace' }}>
                            {body}
                          </pre>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
