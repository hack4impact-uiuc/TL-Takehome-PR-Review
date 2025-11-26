import { Outlet } from "react-router";
import { AppShell } from "@mantine/core";
import Header from "./src/components/header/Header";

const Layout = () => {
  return (
    <AppShell header={{ height: 100 }}>
      <div style={{ width: "80%", margin: "auto" }}>
        <Header />
        <AppShell.Main>
          <Outlet />
        </AppShell.Main>
      </div>
    </AppShell>
  );
};

export default Layout;
