import { AppShell, Box, Group, Image } from "@mantine/core";
import HeaderLink from "./HeaderLink";
import h4iLogo from "./../../assets/h4iLogo.svg";

const Header = () => {
  return (
    <AppShell.Header
      style={(theme) => ({
        background: theme.colors.customBlue[1],
        borderBottom: "none",
      })}
    >
      <Group h="100%">
        <Box
          style={(theme) => ({
            width: "80%",
            margin: "auto",
            borderBottom: "1.5px solid",
            borderColor: theme.colors.customBlue[0],
            paddingBottom: "10px",
          })}
        >
          <Group justify="space-between">
            <Image src={h4iLogo} />
            <Group gap={10}>
              <HeaderLink name={"Courses"} link={"/courses"} />
              <HeaderLink name={"Faculty"} link={"/faculty"} />
            </Group>
          </Group>
        </Box>
      </Group>
    </AppShell.Header>
  );
};

export default Header;
