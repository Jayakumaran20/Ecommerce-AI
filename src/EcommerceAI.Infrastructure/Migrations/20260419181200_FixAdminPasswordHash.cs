using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EcommerceAI.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class FixAdminPasswordHash : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$eg5/1DKhJxdKI3ATurZjuu0b6LPsXUHbvWGavErVgRVJQmhw0N7ZC");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$8K1p/a0dclxGGmIszOoNAuBFH4qV2E7Mv5WxHoXXXn1sMETg3Dviy");
        }
    }
}
