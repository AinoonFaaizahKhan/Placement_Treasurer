import axiosInstance from './axiosInstance.js';

export const getAllCompaniesAPI = async ({ page = 1, sort = 'alpha', search = '' }) => {
  const res = await axiosInstance.get('/companies', {
    params: { page, sort, search },
  });
  return res.data;
};

export const getCompanyAPI = async (companyId) => {
  const res = await axiosInstance.get(`/companies/${companyId}`);
  return res.data;
};

export const getDriveFeedbacksAPI = async ({ companyId, driveId, page = 1, search = '' }) => {
  const res = await axiosInstance.get(
    `/student/feedback/${companyId}/drives/${driveId}/feedbacks`,
    { params: { page, search } }
  );
  return res.data.data;   // ⭐ FIX
};

export const getDriveProgramsAPI = async ({ companyId, driveId, page = 1, search = '' }) => {
  const res = await axiosInstance.get(`/companies/${companyId}/drives/${driveId}/programs`, {
    params: { page, search },
  });
  return res.data;
};

// Admin APIs
export const createCompanyAPI = async (companyData) => {
  const res = await axiosInstance.post('/admin/companies', companyData);
  return res.data;
};


export const createDriveAPI = async (companyId, driveData) => {
  const res = await axiosInstance.post(`/admin/drives/company/${companyId}/drives`, driveData);
  return res.data;
};