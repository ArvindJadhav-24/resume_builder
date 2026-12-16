using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ResumeForge.Api.Data;
using ResumeForge.Api.Models;

namespace ResumeForge.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ResumeController : ControllerBase
{
    private readonly AppDbContext _db;

    public ResumeController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetMyResume()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var resume = await _db.Resumes.FirstOrDefaultAsync(r => r.UserId == userId);
        return Ok(new { contentJson = resume?.ContentJson });
    }

    [HttpPut]
    public async Task<IActionResult> SaveMyResume(SaveResumeDto dto)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var resume = await _db.Resumes.FirstOrDefaultAsync(r => r.UserId == userId);

        if (resume == null)
        {
            resume = new UserResume { UserId = userId, ContentJson = dto.ContentJson };
            _db.Resumes.Add(resume);
        }
        else
        {
            resume.ContentJson = dto.ContentJson;
            resume.UpdatedAt = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync();
        return Ok(new { saved = true });
    }
}
