//built-in modules
import http from "node:http";
import path from "node:path";

//custom modules
import express from "express";
import { Server } from "socket.io";

async function main() {
  const PORT = process.env.PORT || 8000;
  const CHECKBOX_COUNT = 5;

  const state = {
    checkbox: new Array(CHECKBOX_COUNT).fill(false),
  };

  const app = express();
  const io = new Server();

  const server = http.createServer(app);
  io.attach(server);

  //socket handlers below
  io.on("connection", (socket) => {
    console.log(socket.id, "is connected");

    socket.on("client:checkbox:change", (data) => {
      (console.log(data, `socket-id: ${socket.id}`),
        socket.broadcast.emit("server:checkbox:change", data));
      state.checkbox[data.index] = data.checked;
    });
  });

  //express handlers below
  app.use(express.static("./public"));
  app.get("/health", (req, res) => res.json({ health: true }));
  app.get("/checkbox", (req, res) => res.json({ checkbox: state.checkbox }));

  server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

main();
