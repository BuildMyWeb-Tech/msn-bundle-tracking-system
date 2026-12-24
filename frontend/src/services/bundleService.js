import api from "./api";

export const getPono        = (pono) => api.get(`/bundle/pono/${encodeURIComponent(pono)}`).then(r => r.data);
export const getPonoProcess = (pono) => api.get(`/bundle/pono-process/${encodeURIComponent(pono)}`).then(r => r.data);
export const getIssuedGrid  = (pono, uid) => api.get(`/bundle/issued-grid/${encodeURIComponent(pono)}/${encodeURIComponent(uid)}`).then(r => r.data);
export const issueBundle    = (body) => api.post("/bundle/issue", body).then(r => r.data);
export const receiptBundle       = (body) => api.post("/bundle/receipt", body).then(r => r.data);
export const deleteIssueBundle   = (uid)  => api.delete(`/bundle/issue/${encodeURIComponent(uid)}`).then(r => r.data);
