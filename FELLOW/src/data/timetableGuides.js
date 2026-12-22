// Demonstration study guides. These are NOT an official University of London
// syllabus, assessment specification, or a statement from a real mentor.
const assessment = 'Check the current module handbook and virtual learning environment for assessment formats, weightings, deadlines and permitted materials. Confirm any uncertainty with your lecturer. No official assessment breakdown has been supplied.';
const drafts = {
  'Algorithms and Data Structures 2': {
    overview: 'Build on your earlier algorithms work by comparing approaches, analysing time and space complexity, and explaining why a solution works. Practise tracing algorithms by hand and implementing them on small test cases.',
    preparation: ['Revise asymptotic notation, recursion and core data structures.', 'Work through graph traversal and optimisation problems; compare alternative approaches and their constraints.', 'Test normal, empty and boundary cases, and justify correctness and complexity.'],
    pitfalls: ['Giving a Big-O result without explaining how it was derived.', 'Choosing a data structure without considering the operations and constraints.', 'Testing only the happy path or overlooking disconnected inputs.'],
    recommendedResources: ['Your module lectures, tutorials and VLE materials', 'Introduction to Algorithms by Cormen, Leiserson, Rivest and Stein', 'VisuAlgo — interactive algorithm visualisations']
  },
  'Object Oriented Programming': {
    overview: 'Practise modelling a problem as cooperating objects with clear responsibilities. Use encapsulation, abstraction, interfaces and polymorphism to design small, understandable programmes.',
    preparation: ['Draw a class diagram for a small application, then implement it in the language used in class.', 'Practise composition and inheritance; explain when each is appropriate.', 'Write tests for object behaviour, edge cases and invalid input.'],
    pitfalls: ['Creating large classes that handle too many responsibilities.', 'Making all fields public or relying on global state.', 'Using inheritance simply to reuse code instead of modelling a genuine relationship.'],
    recommendedResources: ['Your lecturer’s examples and VLE materials', 'Official documentation for the programming language used in class', 'Head First Object-Oriented Analysis and Design']
  },
  'Software Design and Development': {
    overview: 'Turn requirements into a maintainable software design, then implement and validate it. Practise moving from use cases and architecture to code, tests, documentation and version control.',
    preparation: ['Translate a short problem statement into requirements and acceptance criteria.', 'Create a small modular design and explain its trade-offs.', 'Use version control and run unit and integration tests as features are added.'],
    pitfalls: ['Starting implementation before defining the required behaviour.', 'Overengineering the architecture instead of solving the actual problem.', 'Leaving integration, testing or documentation until the deadline.'],
    recommendedResources: ['Module project brief and VLE materials', 'Pro Git by Scott Chacon and Ben Straub', 'Software Engineering by Ian Sommerville']
  },
  'Computer Security': {
    overview: 'Learn to reason about how systems protect confidentiality, integrity and availability. Connect security principles to access control, authentication, cryptography and secure software design.',
    preparation: ['Identify the assets, trust boundaries and potential risks in a simple system.', 'Compare authentication and authorisation, and practise explaining basic cryptographic concepts.', 'Use sanctioned classroom exercises to practise secure configurations and mitigations.'],
    pitfalls: ['Confusing hashing, encryption and authentication.', 'Treating security as a single feature instead of a system-wide responsibility.', 'Assuming a security control is effective without considering its limitations.'],
    recommendedResources: ['Your module lectures and VLE materials', 'OWASP Top 10 — web application security awareness', 'Computer Security: Principles and Practice by Stallings and Brown']
  }
};
export const guideForTimetableModule = (cohortId, title) => {
  if (cohortId !== 'UOL-CS-Y2-FA26' || !Object.hasOwn(drafts, title)) return null;
  return {
    ...drafts[title], author: 'FELLOW demo content', updated: 'Dec 2026',
    examStructure: assessment, isSample: true
  };
};
