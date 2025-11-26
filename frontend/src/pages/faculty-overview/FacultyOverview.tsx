import { Title, Stack, Group, Button } from "@mantine/core";
import PencilSvg from "./../../assets/pencil.svg?react";
import FacultyTable from "../../components/faculty-table/FacultyTable";
import { useDisclosure } from "@mantine/hooks";
import AddTeacherModal from "../../components/modals/add-teacher-modal/AddTeacherModal";

const FacultyOverview = () => {
  const [
    isAddTeacherModalOpen,
    { open: AddTeacherModalOpen, close: AddTeacherModalClose },
  ] = useDisclosure(false);

  return (
    <>
      <AddTeacherModal
        isOpen={isAddTeacherModalOpen}
        onClose={AddTeacherModalClose}
      />
      <Stack gap={40} pb={100}>
        <Group
          w="100%"
          justify="space-between"
          h="100%"
          mt={30}
          display={"flex"}
        >
          <Title c="black" opacity={"70%"}>
            Faculty Overview
          </Title>
          <Button
            rightSection={
              <PencilSvg width={"20px"} style={{ marginLeft: "10px" }} />
            }
            p={12}
            h="100%"
            variant="filled"
            onClick={AddTeacherModalOpen}
          >
            Add a Teacher
          </Button>
        </Group>
        <FacultyTable />
      </Stack>
    </>
  );
};

export default FacultyOverview;
