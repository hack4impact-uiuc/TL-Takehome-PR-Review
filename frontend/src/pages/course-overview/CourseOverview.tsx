import { Title, Button, Group, Stack, Text, SimpleGrid, Box, TextInput, Select } from "@mantine/core";
import PencilSvg from "./../../assets/pencil.svg?react";
import CourseCard from "../../components/course-card/CourseCard";
import { useDisclosure } from "@mantine/hooks";
import AddCourseModal from "../../components/modals/add-course-modal/AddCourseModal";
import { useQuery } from "@tanstack/react-query";
import { DetailedCourse, Teacher } from "../../types/types";
import { useState } from "react";

const CourseOverview = () => {
  console.log("RENDERED COURSE OVERVIEW"); // Just checking renders

  const [
    isAddCourseModalOpen,
    { open: AddCourseModalOpen, close: AddCourseModalClose },
  ] = useDisclosure(false);

  const [search, setSearch] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState<string | null>("");

  // Fetch teachers
  const { data: teachers } = useQuery({
    queryKey: ["all-teachers"],
    queryFn: () => fetch("http://localhost:5050/teacher/all").then((res) => res.json()),
  });

  const { data: courses, isError, refetch } = useQuery({
    queryKey: ["all-courses"], // This key is static so it won't auto-refetch on state change properly
    queryFn: () => {
      // Grab values directly just to be safe
      // @ts-ignore
      const currentSearch = document.getElementById("search-input")?.value || "";
      
      // console.log("Searching for:", currentSearch);
      
      const url = new URL("http://localhost:5050/course/all");
      if (currentSearch) url.searchParams.append("search", currentSearch);
      if (selectedTeacher) url.searchParams.append("teacher", selectedTeacher);

      return fetch(url.toString())
        .then((res) => res.json())
        .catch((error) => console.error(error));
    },
  });

  // Expose for debugging in console
  // @ts-ignore
  if (courses) (window as any).courses = courses;

  return (
    <>
      <AddCourseModal
        isOpen={isAddCourseModalOpen}
        onClose={AddCourseModalClose}
      />
      {/* Zoom hack to make it fit better on my screen */}
      <Stack gap={40} pb={100} style={{ zoom: 0.9 }}> 
        <Group
          w="100%"
          justify="space-between"
          h="100%"
          mt={30}
          display={"flex"}
        >
          <Title c="black" opacity={"70%"}>
            Course Overview
          </Title>
          <Button
            // Make the button pop more
            style={{ 
                backgroundColor: 'blue', 
                border: '2px solid darkblue',
                fontSize: '18px',
                fontWeight: 'bold',
                boxShadow: '5px 5px 0px black'
            }}
            rightSection={
              <PencilSvg width={"20px"} style={{ marginLeft: "10px" }} />
            }
            p={12}
            h="100%"
            variant="filled"
            onClick={AddCourseModalOpen}
          >
            ADD COURSE +
          </Button>
        </Group>

        {/* Search Bar Area */}
        <Box style={{ border: "1px dashed grey", padding: "20px", borderRadius: "4px", backgroundColor: "#fafafa" }}>
            <Text style={{ marginBottom: "10px", fontWeight: "bold"}}>Filters:</Text>
            <Group>
                <TextInput 
                    id="search-input"
                    label="Search"
                    placeholder="Type name..."
                    value={search}
                    onChange={(e) => {
                        debugger; // Stop here to check values
                        setSearch(e.target.value);
                        // alert("searching..."); // checking if this works
                        // Fetch immediately
                        refetch();
                    }}
                />
                {/* <Select 
                   label="Old Filter"
                   ...
                />
                */}
                <Select 
                    label="Filter by Teacher"
                    data={teachers?.map((t: any) => t.name) || []}
                    value={selectedTeacher}
                    onChange={(val) => {
                        console.log("TEACHER CHANGED TO", val);
                        setSelectedTeacher(val);
                        // wait for state to update then fetch
                        setTimeout(() => refetch(), 100); 
                    }}
                />
            </Group>
        </Box>

        {isError ? (
          <Text style={{ color: 'red', fontSize: '30px', fontWeight: 'bold' }}>
            ERROR LOADING COURSES!!! CHECK CONSOLE
          </Text>
        ) : (
          <SimpleGrid cols={2} spacing={"xl"}>
            {/* Use any to stop typescript errors */}
            {courses?.map((course: any) => (
              <CourseCard
                key={course.name}
                courseId={course._id}
                name={course.name}
                teacher={course.teacherInfo.name}
                enrollment={course.enrollments}
                description={course.description}
              />
            ))}
          </SimpleGrid>
        )}
      </Stack>
    </>
  );
};

export default CourseOverview;