using Microsoft.AspNetCore.Mvc;
using StrataSample.Models;

namespace StrataSample.Controllers;

public class HomeController : Controller
{
    public IActionResult Index()
    {
        return View(new ContactModel());
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public IActionResult Index(ContactModel model)
    {
        if (!ModelState.IsValid)
            return View(model);

        // In a real app: send email, save to DB, etc.
        TempData["Success"] = $"Thank you, {model.Name}. Your message has been received.";
        return RedirectToAction(nameof(Index));
    }
}
