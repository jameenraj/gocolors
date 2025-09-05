// src/declarations.d.ts
declare module "./components/Dashboard" {
    import { FC } from "react";
    const Dashboard: FC<any>; // Replace `any` with actual props if you know them
    export default Dashboard;
}
  