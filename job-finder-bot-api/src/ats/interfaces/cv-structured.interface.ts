export interface CvExperience {
  companyName: string;
  startDate: string;
  endDate: string;
  descriptions: string[];
  location: string;
}

export interface CvProject {
  name: string;
  descriptions: string[];
  startDate: string;
  endDate: string;
  location: string;
}

export interface CvEducation {
  name: string;
  university: string;
  startDate: string;
  endDate: string;
  descriptions: string[];
}

export interface StructuredCvData {
  name: string;
  title: string;
  bio: string;
  location: string;
  email: string;
  phone: string;
  address: string;
  experiences: CvExperience[];
  projects: CvProject[];
  language: string[];
  education: CvEducation[];
}
