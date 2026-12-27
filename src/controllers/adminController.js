
const Company = require("../models/companyModel");
const Technology = require("../models/technologyModel");
const Job = require("../models/jobModel");
const User = require("../models/userModel");
const CoreModel = require("../models/coreModel");
const JobTechnology = require("../models/jobTechnology");
const { validationResult } = require("express-validator");

module.exports = {

    showCompanies: async (req, res) => {
        return res.render("admin/companies", {
            companies: await CoreModel.getAll(Company.tableName),
        });
    },
    showTechnologies: async (req, res) => {
      return res.render("admin/technologies", {
            technologies: await CoreModel.getAll(Technology.tableName)
        });
    },

    showJobs: async (req, res) => {
    return res.render("admin/jobs", {
            jobs: await CoreModel.getAll(Job.tableName),
            users: await CoreModel.getAll(User.tableName),
            companies: await CoreModel.getAll(Company.tableName),
            technologies: await CoreModel.getAll(Technology.tableName),
            errors: []
        });
    },

    createCompany: async (req, res) => {
        await CoreModel.create(Company.tableName,
            {name: req.body.name});
        return res.redirect("/admin/companies");
    },

    createTechnology: async (req, res) => {
        await CoreModel.create(Technology.tableName,
            {name: req.body.name});
        return res.redirect("/admin/technologies");
    },

    createJob: async (req, res) => {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.render("admin/jobs", {
                jobs: await CoreModel.getAll(Job.tableName),
                users: await CoreModel.getAll(User.tableName),
                companies: await CoreModel.getAll(Company.tableName),
                technologies: await CoreModel.getAll(Technology.tableName),
                errors: errors.array(),
            });
        }

        const job = {
            user_id: req.body.user_id,
            company_id: req.body.company_id,
            title: req.body.title,
            salary: req.body.salary || null,
            due_date: req.body.due_date,
        };

        const jobId = await CoreModel.create(Job.tableName, job);

        const technologies = Array.isArray(req.body.technology)
        ? req.body.technology
            : req.body.technology ? [req.body.technology] : [];

        await Promise.all(
            technologies.map((technology) => {
                CoreModel.create(JobTechnology.tableName, {
                    job_id: jobId,
                    technology_id: technology,
                })
            })
        )
        return res.send("Works!")
    },

    deleteTechnology: async (req, res) => {
        const { id } = req.params;
        await CoreModel.deleteById(Technology.tableName);
        return res.redirect("/admin/technologies");
    },
    deleteCompany: async (req, res) => {
        const { id } = req.params;
        await CoreModel.deleteById(Company.tableName);
        return res.redirect("/admin/companies");
    },

    searchJob: async (req, res) => {
        const filters = req.query || {};

        let sql = `SELECT * FROM ${Job.tableName}`;
        const conditions = [];
        const values = [];

        const fields = {
            string_fields: ["title", "due_date", "created_at"],
            other_fields: ["id", "user_id", "company_id", "salary"]
        };

        if (typeof filters.q === "string" && filters.q.trim() !== "") {
            conditions.push("title LIKE ?");
            values.push(`%${filters.q.trim()}%`);
        }

        for (const [key, value] of Object.entries(filters)) {
            if (key === "q") continue;
            if (value === undefined || value === null || String(value).trim() === "") continue;

            if (fields.string_fields.includes(key)) {
                conditions.push(`${key} LIKE ?`);
                values.push(`%${String(value).trim()}%`);
            } else if (fields.other_fields.includes(key)) {
                const numericValue = key === "id" ? Number(value) : value;
                if (key === "id" && Number.isNaN(numericValue)) continue;
                conditions.push(`${key} = ?`);
                values.push(numericValue);
            }
        }

        if (conditions.length > 0) {
            sql += " WHERE " + conditions.join(" AND ");
        }

        const jobs = await Job.search(sql, values);

        return res.render("admin/companySearch", {
            jobs,
            query: filters,
        });
    }
};