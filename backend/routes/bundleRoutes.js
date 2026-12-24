const router = require("express").Router();
const ctrl = require("../controllers/bundleController");

router.get("/pono/:pono", ctrl.getPono);
router.get("/pono-process/:pono", ctrl.getPonoProcess);
router.get("/issued-grid/:pono/:uid", ctrl.getIssuedGrid);
router.post("/issue", ctrl.issueBundle);
router.delete("/issue/:uid", ctrl.deleteIssueBundle);
router.post("/receipt", ctrl.receiptBundle);

module.exports = router;
