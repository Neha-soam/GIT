const express = require("express");
const issueRouter = express.Router();
const issueController= require("../controllers/issueController");
issueRouter.post("/issue/:id",issueController.getIssueById);
issueRouter.get("/issue/create",issueController.createIssue);
issueRouter.get("/issue/all",issueController.getAllIssues);
issueRouter.put("/issue/update/:id",issueController.updateIssueById);
issueRouter.delete("/issue/delete/:id",issueController.deleteIssueById);

module.exports=issueRouter;