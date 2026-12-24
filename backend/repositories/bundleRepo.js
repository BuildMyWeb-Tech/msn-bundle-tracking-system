const { getPool, sql } = require("../database/sqlConnection");

async function getPonoList() {
  const pool = await getPool();
  const result = await pool.request().execute("PR_App_GetPono");
  return result.recordset || [];
}

async function getPonoProcess(pono) {
  const pool = await getPool();
  const result = await pool.request()
    .input("pono", sql.NVarChar(30), String(pono))
    .execute("PR_App_GetPonoProcess");
  return result.recordset || [];
}

async function getIssuedGrid(pono, processuid) {
  const pool = await getPool();
  const result = await pool.request()
    .input("pono", sql.NVarChar(sql.MAX), String(pono))
    .input("processuid", sql.Int, Number(processuid))
    .execute("PR_App_Bundle_Issued_LoadGrid");
  return result.recordset || [];
}

async function issueBundle({ uid, date, pono, processid, partyid, barcode }) {
  const pool = await getPool();
  const result = await pool.request()
    .input("uid", sql.BigInt, uid)
    .input("Date", sql.Date, date)
    .input("PoNo", sql.NVarChar(40), String(pono))
    .input("Processid", sql.Int, Number(processid))
    .input("Partyid", sql.Int, Number(partyid))
    .input("Barcode", sql.NVarChar(sql.MAX), String(barcode))
    .execute("PR_IUD_Bundle_Issue");
  return result.recordset?.[0] || null;
}

async function receiptBundle({ barcode, date, receiptfrom, iqty, rqty }) {
  const pool = await getPool();
  const result = await pool.request()
    .input("BARCODE",      sql.NVarChar(50),  String(barcode))
    .input("DT",           sql.Date,          date)
    .input("RECEIPTFROM",  sql.NVarChar(50),  String(receiptfrom))
    .input("IQTY",         sql.Int,           Number(iqty))
    .input("RQTY",         sql.Int,           Number(rqty))
    .execute("PR_INSERT_BUNDLE_RECEIPT");
  return result.recordsets || [];
}

async function deleteIssueBundle(uid) {
  const pool = await getPool();
  const result = await pool.request()
    .input("uid", sql.Int, Number(uid))
    .execute("PR_App_Delete_BundleIssue");
  return result.recordset?.[0] || null;
}

module.exports = { getPonoList, getPonoProcess, getIssuedGrid, issueBundle, receiptBundle, deleteIssueBundle };
