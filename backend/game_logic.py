def calculate_result(numbers, guesses):
    total = sum(numbers)
    percentage = total / len(numbers)

    min_diff = float("inf")
    winner_index = -1

    for i, guess in enumerate(guesses):
        diff = abs(percentage - guess)
        if diff < min_diff:
            min_diff = diff
            winner_index = i

    return {
        "total": total,
        "percentage": round(percentage, 2),
        "winner": winner_index
    }