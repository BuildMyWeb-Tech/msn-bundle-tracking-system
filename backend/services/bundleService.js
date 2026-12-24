const repo = require("../repositories/bundleRepo");

// mssql/tedious error codes for connection-level failures (not bad data)
const CONNECTION_ERROR_CODES = new Set([
  "ETIMEOUT", "ESOCKET", "ECONNCLOSED", "ECONNRESET", "ELOGIN", "EREQUEST",
]);

function wrapDbError(err) {
  if (CONNECTION_ERROR_CODES.has(err.code) || /timeout|connect/i.test(err.message)) {
    return Object.assign(
      new Error("Database temporarily unavailable — please try again in a moment"),
      { status: 503 }
    );
  }
  return err;
}

async function getPono(pono) {
  let rows;
  try {
    rows = await repo.getPonoList();
  } catch (err) {
    throw wrapDbError(err);
  }

  const target = String(pono).trim().toLowerCase();
  const match = rows.find(r => String(r.Pono ?? "").trim().toLowerCase() === target);
  if (!match) {
    throw Object.assign(new Error("PO No not found"), { status: 404 });
  }
  return match;
}

async function getPonoProcess(pono) {
  try {
    return await repo.getPonoProcess(pono);
  } catch (err) {
    throw wrapDbError(err);
  }
}

async function getIssuedGrid(pono, processuid) {
  try {
    return await repo.getIssuedGrid(pono, processuid);
  } catch (err) {
    throw wrapDbError(err);
  }
}

async function issueBundle({ uid, date, pono, processid, partyid, barcode }) {
  let row;
  try {
    row = await repo.issueBundle({ uid: uid || 0, date, pono, processid, partyid, barcode });
  } catch (err) {
    throw wrapDbError(err);
  }

  const responseCode = Number(row?.ResponseCode ?? row?.Response ?? 0);
  if (responseCode !== 100) {
    throw Object.assign(
      new Error(row?.ResponseMessage || "Failed to save bundle issue"),
      { status: 409 }
    );
  }
  return {
    uid:       row.Uid,
    message:   row.ResponseMessage,
    component: row.component || row.Component || "-",
    size:      row.size || row.Size || "-",
    qty:       row.qty ?? row.Qty ?? row.quantity ?? "-",
  };
}

async function receiptBundle({ barcode, date, receiptfrom, iqty, rqty }) {
  let recordsets;
  try {
    recordsets = await repo.receiptBundle({ barcode, date, receiptfrom, iqty, rqty });
  } catch (err) {
    throw wrapDbError(err);
  }

  const status = recordsets[0]?.[0];
  const responseCode = Number(status?.responsecode ?? 0);

  // SP returns 201 for duplicate/invalid before INSERT; empty recordset means INSERT ran
  if (status && responseCode !== 101) {
    throw Object.assign(
      new Error(status.response || "Failed to save bundle receipt"),
      { status: 409 }
    );
  }

  // On success the SP may return detail in recordset[0] (101 row) or recordset[1]
  const detail = (responseCode === 101 ? recordsets[1]?.[0] : null) || {};
  return {
    message: status?.response || "Saved",
    styleNo: detail.styleno || "-",
    size:    detail.size    || "-",
    barcode: detail.barcode,
    rqty:    detail.rqty,
  };
}

async function deleteIssueBundle(uid) {
  try {
    return await repo.deleteIssueBundle(uid);
  } catch (err) {
    throw wrapDbError(err);
  }
}

module.exports = { getPono, getPonoProcess, getIssuedGrid, issueBundle, receiptBundle, deleteIssueBundle };
