const express = require("express");
const path = require("path");

const app = express();

// De website staat in de hoofdmap
app.use(express.static(__dirname));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log("SHADOW STRIKE draait op poort " + port);
});
