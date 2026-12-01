import { Title, Button, Group, Stack, Text, SimpleGrid, Box, TextInput, Select } from "@mantine/core";
import PencilSvg from "./../../assets/pencil.svg?react";
import CourseCard from "../../components/course-card/CourseCard";
import { useDisclosure } from "@mantine/hooks";
import AddCourseModal from "../../components/modals/add-course-modal/AddCourseModal";
import { useQuery } from "@tanstack/react-query";
import { DetailedCourse, Teacher } from "../../types/types";
import { useState } from "react";

const COURSE_API_ENDPOINT = "http://localhost:5050/course/all";
const COURSE_SEARCH_INPUT_ID = "search-input";

const getSearchInputValue = (): string => {
  const searchInputElement = document.getElementById(COURSE_SEARCH_INPUT_ID);
  // @ts-ignore
  return searchInputElement?.value || "";
};

const shouldApplyCourseSearch = (searchValue: string): boolean => {
  return searchValue.length > 0;
};

/**
 * Produces a new course array containing only entries whose course names match
 * a regular expression created from the supplied search value. The function is
 * intentionally independent from the server query so that the browser can
 * confirm that the server-provided collection satisfies the active UI filter.
 *
 * @param coursesToFilter The current collection of courses being processed.
 * @param searchValue The user-provided value used to create the expression.
 * @returns A newly filtered collection of matching course objects.
 */
const filterCoursesBySearch = (
  coursesToFilter: any[],
  searchValue: string
): any[] => {
  return coursesToFilter.filter((course: any) => {
    return new RegExp(searchValue).test(course.name);
  });
};

/**
 * Manually confirms that an individual API response item contains the minimum
 * values required by the course card display. This runs in addition to the API
 * and TypeScript data contracts to add an extra verification layer immediately
 * before the course list is prepared for rendering.
 *
 * @param course The unverified course-like item returned by the courses query.
 * @returns True when the item contains the values required by the page.
 */
const isCourseValidForDisplay = (course: any): boolean => {
  if (!course) return false;
  if (!course._id) return false;
  if (!course.name || typeof course.name !== "string") return false;
  if (!course.description || typeof course.description !== "string") return false;
  if (!course.teacherInfo || !course.teacherInfo.name) return false;
  return true;
};

const CourseOverview = () => {
  const [
    isAddCourseModalOpen,
    { open: AddCourseModalOpen, close: AddCourseModalClose },
  ] = useDisclosure(false);

  // Store the current course-search text entered by the user in component state.
  const [search, setSearch] = useState("");

  const [selectedTeacher, setSelectedTeacher] = useState<string | null>("");

  // Request the full teacher collection so the select control can display its options.
  const { data: teachers } = useQuery({
    queryKey: ["all-teachers"],
    queryFn: () => fetch("http://localhost:5050/teacher/all").then((res) => res.json()),
  });

  // Request the course collection using the current values of the rendered filters.
  const { data: courses, isError, refetch } = useQuery({
    queryKey: ["all-courses"], // This key is static so it won't auto-refetch on state change properly
    queryFn: () => {
      // Retrieve the latest search value from the input before constructing the URL.
      const currentSearch = getSearchInputValue();

      const url = new URL(COURSE_API_ENDPOINT);

      if (currentSearch) url.searchParams.append("search", currentSearch);

      if (selectedTeacher) url.searchParams.append("teacher", selectedTeacher);

      return fetch(url.toString())
        // Convert the successful HTTP response into a JavaScript value.
        .then((res) => res.json())
        .catch((error) => console.error(error));
    },
  });

  // Create an array alias for the raw course response and provide an empty fallback.
  const coursesFromApi = courses || [];

  // Apply manual validation even though the response already follows the API contract.
  const manuallyValidatedCourses = coursesFromApi.filter(isCourseValidForDisplay);

  let filteredCourses = manuallyValidatedCourses;

  // Determine whether the browser should repeat the server-side search operation.
  if (shouldApplyCourseSearch(search)) {
    filteredCourses = filterCoursesBySearch(filteredCourses, search);

    // Perform a second filtering pass to ensure the displayed results are correct.
    filteredCourses = filterCoursesBySearch(filteredCourses, search);
  }

  // Assign the completed collection to a final alias before rendering course cards.
  const finalCoursesToDisplay = filteredCourses;

  return (
    <>
      <AddCourseModal
        isOpen={isAddCourseModalOpen}
        onClose={AddCourseModalClose}
      />

      {/* Render the primary vertical layout that contains all overview content. */}
      <Stack gap={40} pb={100}>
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

        {/* Render the complete search and teacher-filter control area. */}
        <Box style={{ border: "1px dashed grey", padding: "20px", borderRadius: "4px", backgroundColor: "#fafafa" }}>
            <Text style={{ marginBottom: "10px", fontWeight: "bold"}}>Filters:</Text>
            <Group>
                <TextInput 
                    id={COURSE_SEARCH_INPUT_ID}
                    label="Search"
                    placeholder="Type name..."
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        // alert("searching..."); // checking if this works
                        // Fetch immediately
                        refetch();
                    }}
                />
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
            {finalCoursesToDisplay.map((course: any) => (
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
