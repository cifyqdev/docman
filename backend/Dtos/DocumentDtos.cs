namespace DocManApi.Dtos;

public record DocumentListItemDto(
    int Id,
    string Name,
    string OriginalFileName,
    string Type,
    string Category,
    long Size,
    string Tags,
    string UploadedBy,
    DateTime CreatedAt,
    int ViewCount
);

public record DocumentDetailDto(
    int Id,
    string Name,
    string OriginalFileName,
    string Type,
    string Category,
    long Size,
    string Hash,
    string Tags,
    string UploadedBy,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    int ViewCount
);

public record PagedResult<T>(
    List<T> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages
);

public record DuplicateCheckRequest(string Hash, string FileName, long Size);

public record DuplicateCheckResponse(bool IsDuplicate, List<DuplicateMatch> Matches);

public record DuplicateMatch(int Id, string Name, string UploadedBy, DateTime CreatedAt);

public record UploadRequest(string Name, string Type, string Category, string Tags);
