const router = require("express").Router();
const { register } = require("./../controllers/authcontroller");

router.post("/register", register);
module.exports = router;