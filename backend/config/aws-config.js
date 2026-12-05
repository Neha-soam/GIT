

const { S3Client } = require("@aws-sdk/client-s3");

const s3 = new S3Client({
   region: "ap-southeast-2"
});

const S3_BUCKET = "gitspherebucket";

module.exports = { s3, S3_BUCKET };
