import api from "../api/apiConfig";

const adminService = {
  getUsers: async () => (await api.get("/admin/users")).data,
  updateUserStatus: async (userId, active) =>
    (await api.patch(`/admin/users/${userId}/status`, { active })).data,
  deleteUser: async (userId) =>
    (await api.delete(`/admin/users/${userId}`)).data,
  getSkills: async () => (await api.get("/admin/skills")).data,
  createSkill: async (name) => (await api.post("/admin/skills", { name })).data,
  deleteSkill: async (skillId) =>
    (await api.delete(`/admin/skills/${skillId}`)).data,
  getPosts: async () => (await api.get("/admin/posts")).data,
  deletePost: async (postId) =>
    (await api.delete(`/admin/posts/${postId}`)).data,
};

export default adminService;