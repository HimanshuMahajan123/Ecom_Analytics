import express, { urlencoded } from "express";
import analyticsRoutes from "./routes/analytics.routes.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use("/analytics", analyticsRoutes);

export default app;
