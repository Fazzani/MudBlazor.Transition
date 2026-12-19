using System.Threading.RateLimiting;
using Synker.MudMotion.Generative;

namespace Synker.MudMotion.Playground;

// The provider has a process-wide ceiling even across reconnections. A repair uses a second permit.
internal sealed class ModelBudget : IDisposable
{
    private readonly FixedWindowRateLimiter _limiter = new(new()
    {
        PermitLimit = 20, Window = TimeSpan.FromMinutes(1), QueueLimit = 0
    });

    public bool Acquire()
    {
        using var lease = _limiter.AttemptAcquire();
        return lease.IsAcquired;
    }

    public void Dispose() => _limiter.Dispose();
}

internal sealed class GenerationPolicy(ModelBudget budget, IConfiguration configuration) : IDisposable
{
    private readonly FixedWindowRateLimiter _turns = new(new()
    {
        PermitLimit = 8, Window = TimeSpan.FromMinutes(1), QueueLimit = 0
    });

    public bool AllowTurn()
    {
        using var lease = _turns.AttemptAcquire();
        return lease.IsAcquired;
    }

    public bool AllowProviderCall() => budget.Acquire();

    // Public sandbox capability. Never route a generated name to an arbitrary service.
    public Task<bool> AuthorizeAsync(GenerativeAction action) => Task.FromResult(
        action.Name == "compare" && configuration.GetValue("Generative:EnableComparison", true));

    public void Dispose() => _turns.Dispose();
}
