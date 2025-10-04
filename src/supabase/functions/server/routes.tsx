import { Hono } from "npm:hono";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Projects endpoints
app.get("/make-server-18db365e/projects", async (c) => {
  try {
    const projects = await kv.getByPrefix("project:");
    return c.json({ projects });
  } catch (error) {
    console.error("Error fetching projects:", error);
    return c.json({ error: "Failed to fetch projects" }, 500);
  }
});

app.get("/make-server-18db365e/projects/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const project = await kv.get(`project:${id}`);
    if (!project) {
      return c.json({ error: "Project not found" }, 404);
    }
    return c.json({ project });
  } catch (error) {
    console.error("Error fetching project:", error);
    return c.json({ error: "Failed to fetch project" }, 500);
  }
});

app.post("/make-server-18db365e/projects", async (c) => {
  try {
    const body = await c.req.json();
    const project = body.project;
    
    if (!project || !project.id) {
      return c.json({ error: "Invalid project data" }, 400);
    }

    await kv.set(`project:${project.id}`, project);
    return c.json({ success: true, project });
  } catch (error) {
    console.error("Error creating project:", error);
    return c.json({ error: "Failed to create project" }, 500);
  }
});

app.put("/make-server-18db365e/projects/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const project = body.project;

    if (!project) {
      return c.json({ error: "Invalid project data" }, 400);
    }

    await kv.set(`project:${id}`, project);
    return c.json({ success: true, project });
  } catch (error) {
    console.error("Error updating project:", error);
    return c.json({ error: "Failed to update project" }, 500);
  }
});

app.delete("/make-server-18db365e/projects/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(`project:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting project:", error);
    return c.json({ error: "Failed to delete project" }, 500);
  }
});

// Team members endpoints
app.get("/make-server-18db365e/team-members", async (c) => {
  try {
    const members = await kv.getByPrefix("team-member:");
    return c.json({ members });
  } catch (error) {
    console.error("Error fetching team members:", error);
    return c.json({ error: "Failed to fetch team members" }, 500);
  }
});

app.post("/make-server-18db365e/team-members", async (c) => {
  try {
    const body = await c.req.json();
    const member = body.member;

    if (!member || !member.id) {
      return c.json({ error: "Invalid team member data" }, 400);
    }

    await kv.set(`team-member:${member.id}`, member);
    return c.json({ success: true, member });
  } catch (error) {
    console.error("Error creating team member:", error);
    return c.json({ error: "Failed to create team member" }, 500);
  }
});

app.put("/make-server-18db365e/team-members/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const member = body.member;

    if (!member) {
      return c.json({ error: "Invalid team member data" }, 400);
    }

    await kv.set(`team-member:${id}`, member);
    return c.json({ success: true, member });
  } catch (error) {
    console.error("Error updating team member:", error);
    return c.json({ error: "Failed to update team member" }, 500);
  }
});

app.delete("/make-server-18db365e/team-members/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(`team-member:${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting team member:", error);
    return c.json({ error: "Failed to delete team member" }, 500);
  }
});

// Monthly goal endpoints
app.get("/make-server-18db365e/monthly-goal", async (c) => {
  try {
    const goal = await kv.get("monthly-goal");
    return c.json({ goal: goal || { targetAmount: 20000 } });
  } catch (error) {
    console.error("Error fetching monthly goal:", error);
    return c.json({ error: "Failed to fetch monthly goal" }, 500);
  }
});

app.put("/make-server-18db365e/monthly-goal", async (c) => {
  try {
    const body = await c.req.json();
    const goal = body.goal;

    if (!goal || typeof goal.targetAmount !== "number") {
      return c.json({ error: "Invalid goal data" }, 400);
    }

    await kv.set("monthly-goal", goal);
    return c.json({ success: true, goal });
  } catch (error) {
    console.error("Error updating monthly goal:", error);
    return c.json({ error: "Failed to update monthly goal" }, 500);
  }
});

export default app;
