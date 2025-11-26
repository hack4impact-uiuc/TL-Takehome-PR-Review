import { Title } from "@mantine/core";
import { useLocation, useNavigate } from "react-router";

interface HeaderLinkProps {
  name: string;
  link: string;
}

const HeaderLink = ({ name, link }: HeaderLinkProps) => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <Title
      order={2}
      style={(theme) => ({
        borderBottom: "3px solid",
        borderColor:
          location.pathname === link
            ? theme.colors.customBlue[0]
            : "transparent",
        cursor: "pointer",
        paddingRight: "15px",
        paddingLeft: "15px",
        color: "black",
        opacity: location.pathname === link ? "100%" : "70%",
      })}
      onClick={() => navigate(link)}
    >
      {name}
    </Title>
  );
};

export default HeaderLink;
